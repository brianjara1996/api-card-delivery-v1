import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import helmet from 'helmet';
import { LoggingService, ExceptionsFilter, otelProvider } from '@tiimiit-nestjs-toolkit/paas';

import { AppModule } from './app.module';
import { config } from './config';

async function bootstrap() {
  otelProvider(config().tracing);
  const app = await NestFactory.create(AppModule, {
    logger: new LoggingService(),
  });

  const appConfig = app.get<ConfigService>(ConfigService)['internalConfig']['config'];
  const port = parseInt(appConfig.server.port, 10) || 8080;

  app.setGlobalPrefix(`${appConfig.server.context}`);

  app.use([cookieParser(), compression(), helmet()]);
  app.useGlobalFilters(new ExceptionsFilter(appConfig));
  // If old Api Proxy
  //app.useGlobalFilters(new ExceptionsFilterApiProgram(appConfig));

  app.useGlobalPipes(
    new ValidationPipe({
      validatorPackage: require('@nestjs/class-validator'),
      transformerPackage: require('class-transformer'),
      validateCustomDecorators: true,
      whitelist: true,
      forbidUnknownValues: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  if (appConfig.swagger.enabled) {
    const config = new DocumentBuilder()
      .setTitle(`${appConfig.project.name}`)
      .setVersion(`${appConfig.project.version}`)
      .setDescription(`Swagger - ${appConfig.project.description}`)
      .setExternalDoc('Documentation', appConfig.project.documentation)
      .setContact(
        appConfig.project.author.name,
        appConfig.project.author.url,
        appConfig.project.author.email,
      )
      .addServer(`/${appConfig.server.context}`)
      .build();
    const document = SwaggerModule.createDocument(app, config, {
      ignoreGlobalPrefix: true,
    });
    SwaggerModule.setup(`${appConfig.server.context}/${appConfig.swagger.path}`, app, document);
  }

  if (appConfig.server.corsEnabled) {
    app.enableCors({
      origin: appConfig.server.origins,
      allowedHeaders: `${appConfig.server.allowedHeaders}`,
      methods: `${appConfig.server.allowedMethods}`,
      credentials: appConfig.server.corsCredentials,
    });
  }
  await app.listen(port, async () => {
    const serverUrl = `http://localhost:${port}/${appConfig.server.context}`;
    if (appConfig.swagger.enabled) {
      console.log(`📚 Swagger is running on: ${serverUrl}/${appConfig.swagger.path}`);
    }
    console.log(`🚀 Application is running on: ${serverUrl}`);
  });
}

(async () => await bootstrap())();
