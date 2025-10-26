import { Test, TestingModule } from '@nestjs/testing';
import { AlarmsClassifierServiceController } from './alarm-classifier-service.controller';
import { AlarmClassifierServiceService } from './alarm-classifier-service.service';

describe('AlarmsClassifierServiceController', () => {
  let alarmsClassifierServiceController: AlarmsClassifierServiceController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AlarmsClassifierServiceController],
      providers: [AlarmClassifierServiceService],
    }).compile();

    alarmClassifierServiceController = app.get<AlarmsClassifierServiceController>(AlarmsClassifierServiceController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(alarmClassifierServiceController.getHello()).toBe('Hello World!');
    });
  });
});
