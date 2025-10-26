import { NestFactory } from '@nestjs/core';
import { AlarmsGeneratorModule } from './alarms-generator.module';
import { randomUUID } from 'crypto';

// Polyfill for crypto in Node.js environment
if (!global.crypto) {
  global.crypto = {
    randomUUID: randomUUID,
  } as any;
}

async function bootstrap() {
  await NestFactory.createApplicationContext(AlarmsGeneratorModule);
}
bootstrap();
