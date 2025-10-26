import { Inject, Injectable, Logger } from '@nestjs/common';
import { ALARMS_SERVICE } from './constants';
import { ClientProxy, RmqRecord } from '@nestjs/microservices';
import { Interval } from '@nestjs/schedule';
import { TracingService } from '@app/tracing';

@Injectable()
export class AlarmsGeneratorService {
  private readonly logger = new Logger(AlarmsGeneratorService.name);
  constructor(
    @Inject(ALARMS_SERVICE) private readonly alarmsServiceClient: ClientProxy,
    private readonly tracingService: TracingService,
  ) {
    this.logger.debug('alarmsServiceClient initialized');
  }

  @Interval(5000)
  generateAlarm() {
    this.logger.debug('Generating alarm...');
    const headers = {
      traceId: this.tracingService.generateTraceId(),
    };
    const rmqRecord = new RmqRecord(
      {
        name: 'Alarm ' + new Date().toISOString(),
        buildingId: Math.floor(Math.random() * 100) + 1, // Random building ID for testing
      },
      {
        headers: {
          correlationId: headers.traceId,
        },
      },
    );
    this.alarmsServiceClient.emit('alarm.created', rmqRecord);
  }
}
