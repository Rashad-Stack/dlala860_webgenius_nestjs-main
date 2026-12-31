/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';

export function setupSwagger(app: NestExpressApplication) {
  const config = new DocumentBuilder()
    .setTitle('The Virtual Study Hall')
    .setDescription('API documentation for The Virtual Study Hall application')
    .setVersion('1.0')
    .addServer('http://localhost:5050/api/v1', 'Development server')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  const swaggerOptions = {
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      docExpansion: 'list',
      showRequestHeaders: true,
    },
    customSiteTitle: 'API Docs - Virtual Study Hall',
    customfavIcon: './assets/favicon.png',
    customCss: `
      .topbar-wrapper .link {
        content: url('./assets/logo-white.svg');
        width: 50px;
        height: 50px;
      }
      .swagger-ui .topbar {
        background-color: #3B4368;
        padding: 10px 0;
      }
      .swagger-ui .opblock .opblock-summary .arrow {
        margin-left: auto;
      }
    `,
    customJs: [
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui-bundle.min.js',
    ],
  };

  SwaggerModule.setup('api-docs', app, document, swaggerOptions);
}
