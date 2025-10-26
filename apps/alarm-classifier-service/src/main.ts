import { NestFactory } from '@nestjs/core';
import { AlarmClassifierServiceModule } from './alarm-classifier-service.module';
import { ValidationPipe } from '@nestjs/common';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(AlarmClassifierServiceModule);
  app.useGlobalPipes(new ValidationPipe());

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [process.env.RABBITMQ_URL!],
      queue: 'alarms-classifier-service',
    }
  });
  await app.startAllMicroservices();
  await app.listen(3000);
}
bootstrap();
