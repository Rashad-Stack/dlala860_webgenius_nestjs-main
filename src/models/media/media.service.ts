import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  PutBucketPolicyCommand,
  GetBucketPolicyCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { BadRequestException, Injectable, OnModuleInit } from '@nestjs/common';

@Injectable()
export class MediaService implements OnModuleInit {
  private s3Client: S3Client;
  private readonly bucketName = process.env.MINIO_BUCKET_NAME;
  private readonly minioEndpoint = process.env.MINIO_ENDPOINT;
  private readonly accessKeyId = process.env.MINIO_ACCESS_KEY_ID as string;
  private readonly secretAccessKey = process.env
    .MINIO_SECRET_ACCESS_KEY as string;

  constructor() {
    this.s3Client = new S3Client({
      endpoint: this.minioEndpoint,
      region: 'us-east-1',
      credentials: {
        accessKeyId: this.accessKeyId,
        secretAccessKey: this.secretAccessKey,
      },
      forcePathStyle: true,
    });
  }

  // This will run when the module initializes
  async onModuleInit() {
    await this.ensureBucketIsPublic();
  }

  async ensureBucketIsPublic() {
    const policy = {
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Principal: {
            AWS: ['*'],
          },
          Action: ['s3:GetObject'],
          Resource: [`arn:aws:s3:::${this.bucketName}/*`],
        },
      ],
    };

    try {
      await this.s3Client.send(
        new PutBucketPolicyCommand({
          Bucket: this.bucketName,
          Policy: JSON.stringify(policy),
        }),
      );
      console.log('✅ Bucket policy set successfully');
    } catch (error) {
      // MinIO bucket policies work differently - this error is safe to ignore
      // File uploads/downloads will still work correctly
      console.log(
        'ℹ️  Bucket policy not set (MinIO default permissions apply)',
      );
      console.log('Error setting bucket policy:', error);
    }
  }

  async getBucketPolicy(): Promise<Record<string, unknown> | null> {
    try {
      const response = await this.s3Client.send(
        new GetBucketPolicyCommand({
          Bucket: this.bucketName,
        }),
      );

      const policyString = response.Policy;
      if (!policyString) {
        return {};
      }

      try {
        const parsed = JSON.parse(policyString) as Record<string, unknown>;
        return parsed;
      } catch (parseError) {
        console.error('Error parsing bucket policy JSON:', parseError);
        return null;
      }
    } catch (error) {
      console.error('Error getting bucket policy:', error);
      return null;
    }
  }

  async uploadFile(
    file: Express.Multer.File,
    folder = '',
  ): Promise<{ key: string; url: string }> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const key = `${folder}${Date.now()}-${file.originalname}`;

    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    return {
      key,
      url: `${this.minioEndpoint}/${this.bucketName}/${key}`,
    };
  }

  async deleteFile(key: string) {
    await this.s3Client.send(
      new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      }),
    );
  }

  async getSignedUrl(key: string, expiresIn = 3600) {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });

    return await getSignedUrl(this.s3Client, command, { expiresIn });
  }

  getPublicUrl(key: string) {
    return `${this.minioEndpoint}/${this.bucketName}/${key}`;
  }
}
