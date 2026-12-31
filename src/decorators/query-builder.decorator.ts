import {
  createParamDecorator,
  ExecutionContext,
  BadRequestException,
} from '@nestjs/common';
import { Request } from 'express';

export interface QueryBuilderOptions<TModel = any> {
  searchFields?: (keyof TModel)[];
  enumFields?: (keyof TModel)[];
  booleanFields?: (keyof TModel)[];
  defaultSort?: { field: keyof TModel; order: 'asc' | 'desc' };
  defaultLimit?: number;
  maxLimit?: number;
  select?: Record<string, boolean>;
  include?: Record<string, boolean>;
  additionalFilters?: Record<string, unknown>;
}

export interface QueryParams extends Record<string, unknown> {
  searchTerm?: string;
  q?: string;
  sort?: string;
  page?: string | number;
  limit?: string | number;
  fields?: string;
  include?: string;
  filter?: string | Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
  data: T[];
}

export interface ParsedQuery {
  where: Record<string, unknown>;
  orderBy: Record<string, unknown>;
  skip: number;
  take: number;
  select?: Record<string, unknown>;
  include?: Record<string, unknown>;
}

export const QueryBuilder = createParamDecorator(
  (options: QueryBuilderOptions = {}, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const query = request.query as QueryParams;

    const {
      searchFields = [],
      enumFields = [],
      booleanFields = [],
      defaultSort = { field: 'createdAt' as keyof any, order: 'desc' as const },
      defaultLimit = 10,
      maxLimit = 100,
      select,
      include,
      additionalFilters = {},
    } = options;

    // ========== SEARCH ==========
    const where: Record<string, unknown> = { ...additionalFilters };
    const searchTerm = (query.searchTerm as string) || (query.q as string);

    if (searchTerm && searchFields.length > 0) {
      where.OR = searchFields.map((field) => ({
        [field]: { contains: searchTerm, mode: 'insensitive' },
      }));
    }

    // ========== FILTER ==========
    const excludeKeys = [
      'searchTerm',
      'q',
      'sort',
      'limit',
      'page',
      'fields',
      'include',
      'filter',
    ];

    // Helper function to process field values
    const processFieldValue = (fieldName: string, value: any) => {
      if (booleanFields.includes(fieldName as keyof any)) {
        const boolValue = value === 'true' || value === true;
        return { equals: boolValue };
      } else if (enumFields.includes(fieldName as keyof any)) {
        return { equals: value };
      } else {
        return {
          contains: typeof value === 'string' ? value : JSON.stringify(value),
          mode: 'insensitive',
        };
      }
    };

    // Support ?filter[field]=value syntax from express query parser
    Object.keys(query)
      .filter((key) => key.startsWith('filter[') && key.endsWith(']'))
      .forEach((key) => {
        const fieldName = key.slice(7, -1);
        const value = query[key];
        if (value !== undefined && value !== null && value !== '') {
          where[fieldName] = processFieldValue(fieldName, value);
        }
      });

    // Support direct query params (legacy)
    Object.keys(query)
      .filter((key) => !excludeKeys.includes(key))
      .forEach((key) => {
        const value = query[key];
        if (value !== undefined && value !== null && value !== '') {
          where[key] = processFieldValue(key, value);
        }
      });

    // ========== SORT ==========
    let orderBy: Record<string, unknown> = {
      [defaultSort.field]: defaultSort.order,
    };

    if (query.sort) {
      const sortParts = String(query.sort).split(':');
      const field = sortParts[0]?.trim();
      let rawOrder = (sortParts[1] || '').toLowerCase();

      if (!field) {
        throw new BadRequestException(
          'Invalid sort format. Use sort=field:asc|desc',
        );
      }

      // normalize common typos (optional)
      if (!rawOrder) {
        rawOrder = defaultSort.order;
      } else if (rawOrder.startsWith('d')) {
        rawOrder = 'desc';
      } else if (rawOrder.startsWith('a')) {
        rawOrder = 'asc';
      }

      if (rawOrder !== 'asc' && rawOrder !== 'desc') {
        throw new BadRequestException(
          `Invalid sort order '${sortParts[1]}'. Use 'asc' or 'desc'.`,
        );
      }

      // Replace default sort with custom sort
      orderBy = { [field]: rawOrder };
    }

    // ========== PAGINATION ==========
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(
      maxLimit,
      Math.max(1, Number(query.limit) || defaultLimit),
    );
    const skip = (page - 1) * limit;

    // ========== FIELD SELECTION ==========
    let selectFields: Record<string, any> | undefined = options.select;

    if (query.fields) {
      const fields = String(query.fields)
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean);

      selectFields = selectFields ? { ...selectFields } : {};

      const addNested = (obj: Record<string, any>, parts: string[]) => {
        const [head, ...rest] = parts;
        if (!head) return;
        if (rest.length === 0) {
          obj[head] = true;
          return;
        }
        if (!obj[head] || typeof obj[head] !== 'object') {
          obj[head] = {};
        }
        if (!obj[head].select) obj[head].select = {};
        addNested(obj[head].select, rest);
      };

      for (const f of fields) {
        const parts = f
          .split('.')
          .map((p) => p.trim())
          .filter(Boolean);
        if (parts.length === 0) continue;
        addNested(selectFields, parts);
      }
    }

    // ========== INCLUDE RELATIONS ==========
    // Only use options.include if client did NOT request specific fields (select).
    let includeRelations: Record<string, boolean> | undefined;
    if (query.include) {
      const relations = String(query.include)
        .split(',')
        .map((r) => r.trim())
        .filter((r) => r.length > 0);
      includeRelations = relations.reduce<Record<string, boolean>>(
        (acc, relation) => {
          acc[relation] = true;
          return acc;
        },
        {},
      );
    } else if (!selectFields && include) {
      // attach default include only when no selectFields requested
      includeRelations = include;
    }

    // ========== RETURN PARSED QUERY ==========
    const parsedQuery: ParsedQuery = {
      where,
      orderBy,
      skip,
      take: limit,
      ...(selectFields &&
        Object.keys(selectFields).length > 0 && { select: selectFields }),
      ...(includeRelations &&
        Object.keys(includeRelations).length > 0 && {
          include: includeRelations,
        }),
    };

    return {
      ...parsedQuery,
      page,
      limit,
    };
  },
);

// ==================== HELPER FUNCTION ====================
/**
 * Execute query with pagination metadata
 */
export async function executeQuery<T>(
  model: {
    findMany: (params: any) => Promise<T[]>;
    count: (params: any) => Promise<number>;
  },
  parsedQuery: ParsedQuery & { page: number; limit: number },
): Promise<PaginatedResponse<T>> {
  const { page, limit, ...queryParams } = parsedQuery;

  const [data, total] = await Promise.all([
    model.findMany(queryParams),
    model.count({ where: queryParams.where }),
  ]);

  const totalPage = Math.ceil(total / limit);

  return {
    meta: {
      page,
      limit,
      total,
      totalPage,
    },
    data,
  };
}
