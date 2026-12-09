import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';

export interface NotificationPayload {
  title: string;
  message: string;
  recipientId: string;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class NotificationsService {
  constructor(@InjectQueue('notifications') private readonly queue: Queue) {}

  async sendNotification(payload: NotificationPayload) {
    await this.queue.add('send', payload);
    return { status: 'queued' };
  }
}
