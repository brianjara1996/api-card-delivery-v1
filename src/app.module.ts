import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ArchetypeModule } from '@tiimiit-nestjs-toolkit/archetype';
import {
  HealthModule,
  TracingModule,
  TracingInterceptor,
  LoggingModule,
  LoggingInterceptor,
  ObservabilityInterceptor,
  ObservabilityModule,
  FormatService,
  ResponseInterceptor,
} from '@tiimiit-nestjs-toolkit/paas';
import { HttpClientModule, HttpClientInterceptor } from '@tiimiit-nestjs-toolkit/http-client';

import { UtilsModule } from './utils/utils.module';
import { UsersModule } from './users/users.module';
import { CharactersModule } from './characters/characters.module';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { config, environments, validationSchema } from './config';

import { CardDeliveryModule } from './card-delivery.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: environments[`${process.env.NODE_ENV}`],
      ignoreEnvFile: process.env.NODE_ENV === 'production' || false,
      load: [config],
      isGlobal: true,
      validationSchema,
    }),
    ArchetypeModule,
    HealthModule,
    TracingModule,
    LoggingModule,
    ObservabilityModule,
    HttpClientModule,
    UtilsModule,
    CharactersModule,
    UsersModule,
    CardDeliveryModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    FormatService,
    {
      provide: APP_INTERCEPTOR,
      useClass: TracingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ObservabilityInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: HttpClientInterceptor,
    },
  ],
})
export class AppModule {}
