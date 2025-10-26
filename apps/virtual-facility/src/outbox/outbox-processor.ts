import { Inject, Injectable, Logger } from '@nestjs/common';
import { OutboxService } from './outbox.service';
import { WORKFLOWS_SERVICE } from '../constant';
import { ClientProxy, RmqRecord } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Outbox } from './entities/outbox.entity';
import { Cron, CronExpression } from '@nestjs/schedule';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class OutboxProcessor {
  private readonly logger = new Logger(OutboxProcessor.name);
  constructor(
    private readonly outboxService: OutboxService,
    @Inject(WORKFLOWS_SERVICE)
    private readonly workflowsService: ClientProxy,
    @InjectRepository(Outbox)
    private readonly outboxRepository: Repository<Outbox>,
  ) {}

  /**
   * This method will be executed every 10 seconds.
   * Production-ready applications should use a more reasonable interval.
   * Also, in the real-world system, we would rather use "@nestjs/bull" instead of "@nestjs/schedule"
   * because it provides more sophisticated features (e.g. locking, supports multiple nodes running in parallel etc.).
   */
  public async processOutboxMessages() {
    this.logger.debug('Checking for unprocessed outbox messages...');
    const unprocessedMessages = await this.outboxService.getUnprocessedMessages(
      {
        target: 'workflows-service',
        take: 10,
      },
    );
    this.logger.debug(
      `Found ${unprocessedMessages.length} unprocessed messages.`,
    );
    await Promise.all(
      unprocessedMessages.map(async (message) => {
        try {
          await this.dispatchWorkflowEvent(message);
          // Instead of removing the message from the database, we could also update the message status to "processed".
          // However, for simplicity sake, we'll just remove the message from the database.
          await this.outboxRepository.delete(message.id);
        } catch (error) {
          this.logger.error(
            `Failed to process outbox message with id ${message.id}: ${error.message}`,
          );
        }
      }),
    );
  }

  public async dispatchWorkflowEvent(outbox: Outbox) {
    const rmqRecord = new RmqRecord(outbox.payload, {
      messageId: `${outbox.id}`,
    });
    console.log('value to dispatchWorkflowEvent:', outbox);
    await firstValueFrom(this.workflowsService.emit(outbox.type, rmqRecord));
  }
}
