import { Channel } from "amqplib";
import * as client from 'amqplib'
import { getLogger } from "../logger";

export class Broker<T> {
  private channel!: Channel;
  private connected!: boolean;

  public constructor(private host: string){}

  public async connect() {
    if (this.connected && this.channel) return;

    try {
      const channelModel = await client.connect(`amqp://${this.host}`)

      this.channel = await channelModel.createChannel();
      this.connected = true;
      getLogger().info('Connected to RabbitMQ');
    } catch (err) {
      getLogger().error(err, 'Error connecting to RabbitMQ');
      throw err;
    }
  }

  async sendToQueue(queue: string, message: T) {
    try {
      if (!this.channel) {
        getLogger().debug('Channel not found, connecting to RabbitMQ');
        await this.connect();
      }

      this.channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)));
    } catch (err) {
      getLogger().error(err, 'Error sending message to queue', { queue, message });
      throw err;
    }
  }


  async consumeFromQueue(queue: string, callback: (msg: T | null) => void) {
    if (!this.channel) {
      getLogger().debug('Channel not found, connecting to RabbitMQ');
      await this.connect();
    }

    await this.channel.assertQueue(queue, { durable: true });

    this.channel.consume(queue, (msg) => {
      if (!msg || !msg.content) {
        return getLogger().debug('No message found, skipping');
      }

      try {
        const data = JSON.parse(msg.content.toString()) as T;
        callback(data);
        this.channel.ack(msg);
      } catch (err) {
        getLogger().error(err, 'Error parsing message, still acking', { queue, message: msg.content.toString() });
        this.channel.ack(msg);
      }
    }, { noAck: false})

    
  }
}