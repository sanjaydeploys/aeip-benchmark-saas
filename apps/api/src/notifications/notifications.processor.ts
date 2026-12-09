import { Processor, Process } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('notifications')
export class NotificationsProcessor {
  @Process('send')
  async handleSend(job: Job) {
    // placeholder: integrate with actual notification provider
    console.log('Sending notification', job.data);
    return { delivered: true };
  }
}
