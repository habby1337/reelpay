import {S3Client as AWSClient, PutObjectCommand } from '@aws-sdk/client-s3';
import { getLogger } from '../logger';
import { Logger } from 'pino';
import { AwsCredentialIdentity } from '@aws-sdk/types';
import { ensureError } from '../utils';

export class S3Client {
  private s3Client: AWSClient; 
  private bucketName: string;
  private region: string;
  private logger: Logger;

  constructor(bucketName: string) {
    this.bucketName = bucketName;
    this.region = process.env.AWS_REGION || '';
    this.logger = getLogger().child({ component: 's3client' });
    this.s3Client = new AWSClient({ region: this.region, credentials: this.resolveCreds() });
  }

  protected resolveCreds(): AwsCredentialIdentity {
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    if (!accessKeyId || !secretAccessKey) {
      this.logger.error('AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY are required');
      throw new Error('AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY are required');
    }
    return {
      accessKeyId,
      secretAccessKey,
    };
  }


  public async getUploadUrl(key: string, expiresIn: Date) {
   const preSignedUrl = await this.getPresignedPost(key, expiresIn); 
   return preSignedUrl;
  }

  protected async getPresignedPost(key: string, expiresIn: Date) {
    try {
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      Expires: expiresIn,
      });
      const preSignedUrl = await this.s3Client.send(command);
      return preSignedUrl;
    } catch (error) {
      const e = ensureError(error);
      this.logger.error(e.message);
      throw e;
    }
  }
 
}

