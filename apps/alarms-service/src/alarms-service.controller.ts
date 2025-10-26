import { Controller, Inject, Logger } from '@nestjs/common';
import { AlarmsServiceService } from './alarms-service.service';
import { ClientProxy, EventPattern, Payload } from '@nestjs/microservices';
import { ALARMS_CLASSIFIER_SERVICE, NOTIFICATIONS_SERVICE } from './constant';
import { lastValueFrom } from 'rxjs';
import { TracingLogger } from '@app/tracing/tracing.logger';

@Controller()
export class AlarmsServiceController {
  constructor(
    @Inject(ALARMS_CLASSIFIER_SERVICE)
    private readonly alarmsService: ClientProxy,
    @Inject(NOTIFICATIONS_SERVICE)
    private readonly notificationsService: ClientProxy,
    private readonly logger: TracingLogger,
  ) {
    console.log('logger initialized');
  }

  @EventPattern('alarm.created')
  async create(@Payload() data: { name: string; buildingId: number }) {
    this.logger.debug(
      `Received alarm.created event with data: ${JSON.stringify(data)}`,
    );

    const alarmClassification = await lastValueFrom(
      this.alarmsService.send('alarm.classify', { name: data.name }),
    );

    const noty$ = this.notificationsService.emit('notification.send', {
      alarm: data,
      category: alarmClassification.category,
    });
    await lastValueFrom(noty$);
    this.logger.debug('dispatched notification.send event emitted');
  }
}
