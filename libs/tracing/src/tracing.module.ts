import { Module } from '@nestjs/common';
import { TracingService } from './tracing.service';
import { TracingLogger } from './tracing.logger';
import { RmqClientModule } from './rmq-client/rmq-client.module';

@Module({
  providers: [TracingService, TracingLogger],
  exports: [TracingService, TracingLogger],
  imports: [RmqClientModule],
})
export class TracingModule {}
