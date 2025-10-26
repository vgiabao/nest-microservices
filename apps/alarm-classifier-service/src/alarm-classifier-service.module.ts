import { Module } from '@nestjs/common';
import { AlarmsClassifierServiceController } from './alarm-classifier-service.controller';
import { AlarmClassifierServiceService } from './alarm-classifier-service.service';

@Module({
  imports: [],
  controllers: [AlarmsClassifierServiceController],
  providers: [AlarmClassifierServiceService],
})
export class AlarmClassifierServiceModule {}
