import {
	S3Client as AWSClient,
	CreateBucketCommand,
	HeadBucketCommand,
	HeadObjectCommand,
	NotFound,
	PutObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Logger } from 'pino';
import { getLogger } from '../logger';
import { ensureError } from '../utils';

const PRESIGN_EXPIRY_SECONDS = 60 * 60 * 4;

function isS3Error(error: unknown, name: string): boolean {
	return typeof error === 'object' && error !== null && 'name' in error && (error as { name: string }).name === name;
}

function createAwsClient(): AWSClient {
	const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
	const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
	const region = process.env.AWS_REGION || 'us-east-1';
	const endpoint = process.env.S3_ENDPOINT;

	if (!accessKeyId || !secretAccessKey) {
		throw new Error('AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY are required');
	}

	return new AWSClient({
		region,
		endpoint,
		forcePathStyle: Boolean(endpoint),
		credentials: { accessKeyId, secretAccessKey },
	});
}

export class S3Client {
	private readonly s3Client: AWSClient;
	private readonly logger: Logger;

	constructor(private readonly bucketName: string) {
		this.logger = getLogger().child({ component: 's3client', bucket: bucketName });
		this.s3Client = createAwsClient();
	}

	private handleError(error: unknown, context: string): never {
		const e = ensureError(error);
		this.logger.error({ err: e }, context);
		throw e;
	}

	async ensureBucket(): Promise<void> {
		try {
			await this.s3Client.send(new HeadBucketCommand({ Bucket: this.bucketName }));
			return;
		} catch (error) {
			if (!isS3Error(error, 'NotFound') && !(error instanceof NotFound)) {
				this.handleError(error, 'failed to check bucket');
			}
		}

		try {
			await this.s3Client.send(new CreateBucketCommand({ Bucket: this.bucketName }));
		} catch (error) {
			if (
				isS3Error(error, 'BucketAlreadyOwnedByYou') ||
				isS3Error(error, 'BucketAlreadyExists')
			) {
				return;
			}
			this.handleError(error, 'failed to create bucket');
		}
	}

	async doesObjectExist(key: string): Promise<boolean> {
		try {
			await this.s3Client.send(new HeadObjectCommand({ Bucket: this.bucketName, Key: key }));
			return true;
		} catch (error) {
			if (isS3Error(error, 'NotFound') || error instanceof NotFound) {
				return false;
			}
			this.handleError(error, 'failed to check object');
		}
	}

	async putFile(key: string, localPath: string): Promise<void> {
		try {
			const body = await readFile(localPath);
			await this.s3Client.send(
				new PutObjectCommand({
					Bucket: this.bucketName,
					Key: key,
					Body: body,
					ContentType: contentTypeFromPath(localPath),
				}),
			);
		} catch (error) {
			this.handleError(error, 'failed to upload file');
		}
	}

	async getUploadUrl(key: string, fileType: string): Promise<{ url: string; expiresAt: string }> {
		try {
			const command = new PutObjectCommand({
				Bucket: this.bucketName,
				Key: key,
				ContentType: fileType,
			});
			const url = await getSignedUrl(this.s3Client, command, { expiresIn: PRESIGN_EXPIRY_SECONDS });
			return {
				url: toPublicUrl(url),
				expiresAt: new Date(Date.now() + PRESIGN_EXPIRY_SECONDS * 1000).toISOString(),
			};
		} catch (error) {
			this.handleError(error, 'failed to create presigned url');
		}
	}
}

function contentTypeFromPath(filePath: string): string | undefined {
	switch (path.extname(filePath).toLowerCase()) {
		case '.mp4':
			return 'video/mp4';
		case '.m3u8':
			return 'application/vnd.apple.mpegurl';
		default:
			return undefined;
	}
}

function toPublicUrl(url: string): string {
	const publicEndpoint = process.env.S3_PUBLIC_ENDPOINT;
	const internalEndpoint = process.env.S3_ENDPOINT;
	if (!publicEndpoint || !internalEndpoint) return url;

	const internal = internalEndpoint.replace(/\/$/, '');
	const pub = publicEndpoint.replace(/\/$/, '');
	return url.startsWith(internal) ? `${pub}${url.slice(internal.length)}` : url;
}
