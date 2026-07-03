import fs from 'node:fs/promises';
import * as amqplib from 'amqplib';
import { parse } from 'yaml';
import { z } from 'zod';
import { getLogger } from '../logger';

const BindingSchema = z
  .object({
    exchange: z.string().default(''),
    queue: z.string().min(1),
    routingKey: z.string().optional(),
    routing_key: z.string().optional(),
  })
  .transform((binding) => ({
    exchange: binding.exchange,
    queue: binding.queue,
    routingKey: binding.routingKey ?? binding.routing_key ?? '',
  }));

const RabbitSeedSchema = z.object({
  version: z.literal(1),
  exchanges: z
    .array(
      z.object({
        name: z.string().min(1),
        type: z.enum(['topic', 'direct', 'fanout', 'headers']).default('topic'),
        durable: z.boolean().default(true),
      }),
    )
    .default([]),
  queues: z.array(
    z.object({
      name: z.string().min(1),
      durable: z.boolean().default(true),
    }),
  ),
  bindings: z.array(BindingSchema).default([]),
});

export type RabbitSeed = z.infer<typeof RabbitSeedSchema>;

export async function loadRabbitSeed(manifestPath: string): Promise<RabbitSeed> {
  const raw = await fs.readFile(manifestPath, 'utf8');
  return RabbitSeedSchema.parse(parse(raw));
}

export async function seedRabbitFromYaml(manifestPath: string, url?: string): Promise<void> {
  const logger = getLogger().child({ component: 'rabbitmq-seed' });
  const amqpUrl = url ?? process.env.RABBITMQ_URL;

  if (!amqpUrl) {
    throw new Error('RABBITMQ_URL is required');
  }

  logger.info('seeding rabbitmq from %s', manifestPath);
  logger.info('using broker at %s', amqpUrl.replace(/:[^:@]+@/, ':***@'));

  const manifest = await loadRabbitSeed(manifestPath);
  const conn = await amqplib.connect(amqpUrl);
  const channel = await conn.createChannel();

  try {
    for (const exchange of manifest.exchanges) {
      await channel.assertExchange(exchange.name, exchange.type, { durable: exchange.durable });
      logger.info('exchange ready: %s (%s)', exchange.name, exchange.type);
    }

    for (const queue of manifest.queues) {
      await channel.assertQueue(queue.name, { durable: queue.durable });
      logger.info('queue ready: %s', queue.name);
    }

    for (const binding of manifest.bindings) {
      await channel.bindQueue(binding.queue, binding.exchange, binding.routingKey);
      logger.info(
        'binding ready: %s → %s [%s]',
        binding.exchange || '(default)',
        binding.queue,
        binding.routingKey || '(empty)',
      );
    }

    logger.info('rabbitmq seed complete');
  } finally {
    await channel.close();
    await conn.close();
  }
}