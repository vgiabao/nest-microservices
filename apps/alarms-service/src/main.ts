import { NestFactory } from '@nestjs/core';
import { AlarmsServiceModule } from './alarms-service.module';
import { Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(AlarmsServiceModule);
  app.connectMicroservice({
    transport: Transport.RMQ,
    options: {
      urls: [process.env.RABBITMQ_URL!],
      queue: 'alarms-service'
    }},
    { inheritAppConfig: true }
  )
  await app.startAllMicroservices();

  await app.listen(process.env.port ?? 3000);
}
bootstrap();
