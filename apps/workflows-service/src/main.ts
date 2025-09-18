import { NestFactory } from '@nestjs/core';
import { WorkflowsServiceModule } from './workflows-service.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(WorkflowsServiceModule);
  app.connectMicroservice<MicroserviceOptions>(
    {
      transport: Transport.NATS,
      options: {
        url: process.env.NATS_URL
      }
    }, {
      inheritAppConfig: true
    }
  )
  await app.startAllMicroservices();
  await app.listen(process.env.port ?? 3001);
}
bootstrap();
