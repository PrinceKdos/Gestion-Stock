import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Log } from './log.entity';
import { LogsService } from './logs.service';
import { LogsController } from './logs.controller';
import { LogsInterceptor } from './logs.interceptor';

@Module({
  imports: [TypeOrmModule.forFeature([Log])],
  controllers: [LogsController],
  providers: [
    LogsService,
    // Enregistre l'intercepteur pour TOUTE l'application
    { provide: APP_INTERCEPTOR, useClass: LogsInterceptor },
  ],
  exports: [LogsService], // utilisé par AuthModule (journal des connexions)
})
export class LogsModule {}
