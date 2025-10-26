import { Injectable } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InboxService } from '../inbox/inbox.service';
import { take } from 'rxjs';
import { Inbox } from '../inbox/entities/inbox.entity';
import { EntityManager } from 'typeorm';
import { Workflow } from './entities/workflow.entity';

@Injectable()
export class WorkflowsInboxProcessor {
  private readonly logger = new Logger(WorkflowsInboxProcessor.name);
  constructor(private readonly inboxService: InboxService) {}

  /**
   * This method will be executed every 10 seconds.
   * Production-ready applications should use a more reasonable interval.
   * Also, in the real-world system, we would rather use "@nestjs/bull" instead of "@nestjs/schedule"
   * because it provides more sophisticated features (e.g. locking, supports multiple nodes running in parallel etc.).
   */

  @Cron(CronExpression.EVERY_10_SECONDS)
  async processInboxMessages() {
    this.logger.debug('processInboxMessages called');

    await this.inboxService.processInboxMessages(
      async (messages, manager) => {
        console.log('messages to process:', messages);
        return Promise.all(
          messages.map(async (message) => {
            if (message.pattern === 'workflows.created') {
              return this.createWorkflow(message, manager);
            }
          }),
        );
      },
      { take: 10 },
    );
  }

  async createWorkflow(message: Inbox, manager: EntityManager) {
    const workflowRepository = manager.getRepository(Workflow);
    const workflow = workflowRepository.create({
      ...message.payload,
    });

    const newWorkflowEntity = await workflowRepository.save(workflow);

    this.logger.debug(
      `Created workflow with id ${newWorkflowEntity.id} for building ${newWorkflowEntity.buildingId}`,
    );

    // Mark the inbox message as processed
    message.status = 'processed';
    await manager.update(Inbox, message.id, { status: 'processed' });
  }
}
