import fs from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';
import { getLogger } from '../logger';
import { S3Client } from '../s3';

const S3SeedSchema = z.object({
  version: z.literal(1),
  buckets: z.array(z.string().min(1)),
  objects: z.array(
    z.object({
      bucket: z.string().min(1),
      key: z.string().min(1),
      file: z.string().min(1),
    }),
  ).optional(),
});

export type S3Seed = z.infer<typeof S3SeedSchema>;

export async function loadS3Seed(manifestPath: string): Promise<S3Seed> {
  const raw = await fs.readFile(manifestPath, 'utf8');
  return S3SeedSchema.parse(parse(raw));
}

function resolveSeedFile(manifestPath: string, relativeFile: string): string {
  return path.resolve(path.dirname(manifestPath), relativeFile);
}

function getClientForBucket(clients: Map<string, S3Client>, bucket: string): S3Client {
  let client = clients.get(bucket);
  if (!client) {
    client = new S3Client(bucket);
    clients.set(bucket, client);
  }
  return client;
}

export async function seedS3FromYaml(manifestPath: string): Promise<void> {
  const logger = getLogger().child({ component: 's3-seed' });

  logger.info('seeding s3 from %s', manifestPath);
  logger.info('using file storage located at %s', process.env.S3_ENDPOINT);

  const manifest = await loadS3Seed(manifestPath);
  const clients = new Map<string, S3Client>();

  for (const bucket of manifest.buckets) {
    logger.info('ensuring bucket: %s', bucket);

    await getClientForBucket(clients, bucket).ensureBucket();
    logger.info('bucket ready: %s', bucket);
  }

  if (!manifest.objects) return logger.info('no objects to seed, skipping!'); 
  for (const obj of manifest.objects) {
    const client = getClientForBucket(clients, obj.bucket);
    const localPath = resolveSeedFile(manifestPath, obj.file);

    if (await client.doesObjectExist(obj.key)) {
      logger.debug('skip existing s3://%s/%s', obj.bucket, obj.key);
      continue;
    }

    await client.putFile(obj.key, localPath);
    logger.info('uploaded %s → s3://%s/%s', localPath, obj.bucket, obj.key);
  }
}