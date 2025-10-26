import { Controller, Logger } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';

@Controller()
export class NotificationsServiceController {
  private readonly logger = new Logger(NotificationsServiceController.name);

  @EventPattern('notification.send')
  sendNotification(@Payload() data: unknown, @Ctx() ctx: RmqContext) {
    // In the real-world application, this service would be responsible for notifying other services (or user) about the alarm.
    // For example, it could send an email to the building manager/department about the alarm.
    // It could also send an SMS message to the maintenance team.

    this.logger.debug(
      `Sending notification about the alarm: ${JSON.stringify(data)}`,
    );

    const channel = ctx.getChannelRef();
    const originalMsg = ctx.getMessage();
    this.logger.debug(
      `originalMsg.fields.redelivered: ${originalMsg.fields.redelivered}`,
    );
    if (originalMsg.fields.redelivered) {
      this.logger.verbose(`Message was redelivered`);
      return channel.ack(originalMsg); // Acknowledge the message to remove it from the queue
    }
    // Simulate sending notification error
    channel.nack(originalMsg); // NACK the message and do not requeue it
  }
}
