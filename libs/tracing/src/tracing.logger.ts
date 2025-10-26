import { ConsoleLogger, Inject, Injectable, Scope } from '@nestjs/common';
import { INQUIRER } from '@nestjs/core';
import { CONTEXT, RmqContext } from '@nestjs/microservices';
import type { RequestContext } from '@nestjs/microservices';

@Injectable({ scope: Scope.REQUEST })
export class TracingLogger extends ConsoleLogger {
  constructor(
    @Inject(CONTEXT) private readonly ctx: RequestContext<unknown, RmqContext>,
    @Inject(INQUIRER) host: object,
  ) {
    const clsName = host?.constructor?.name;
    super(clsName);
  }

  protected formatContext(context: string): string {
    // To add support for other message brokers, you can simply check the instance type of this.ctx
    // For example, if (this.ctx instanceof RmqContext) { ... }
    let traceId = (this.ctx.context as RmqContext).getMessage().properties
      .headers.correlationId;
    return super.formatContext(context) + `[traceId: ${traceId}] `;
  }
}
