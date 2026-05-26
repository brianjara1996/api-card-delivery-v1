import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Typings } from '@tiimiit-nestjs-toolkit/paas';
import { cleanAllMock, createMock } from '@tiimiit-nestjs-toolkit/test-utils';
import request from 'supertest';
import { URL } from 'url';
import * as path from 'path';
import * as fs from 'fs';

import { AppModule } from '../src/app.module';

const readFixtureFile = (filePath: string) => {
  const absolutePath = path.resolve(__dirname, filePath);
  const fileContents = fs.readFileSync(absolutePath, 'utf8');
  return JSON.parse(fileContents);
};

const userID = 1;
const cuit_applicant = '30-59891004-5';
const api_name = process.env.PROXY_API_NAME;
const api_version = process.env.PROXY_API_VERSION;
const identifier = '007';

jest.setTimeout(30000);
describe('AppController (e2e)', () => {
  let app: INestApplication;
  let appConfig: Typings.AppConfig;

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    appConfig = app.get<ConfigService>(ConfigService)['internalConfig']['config'];
  });

  afterEach(async () => {
    cleanAllMock();
  });

  afterAll(async () => {
    await app.close();
  });

  it('(GET) /health/liveness', async () => {
    return request(app.getHttpServer()).get('/health/liveness').expect(200).expect({
      status: 'up',
    });
  });

  it('(GET) /health/readiness', async () => {
    const urlAccessValidation = new URL(appConfig.services.accessValidationAPI.url);
    createMock({
      url: `${urlAccessValidation.origin}${appConfig.services.accessValidationAPI.healthPath}`,
      method: 'get',
      statusCode: 200,
      responseBody: readFixtureFile('../fixtures/accessValidation/health-response-200.json'),
    });
        const urlCardDelivery = new URL(appConfig.services.cardDeliveryMS.url);
    createMock({
      url: `${urlCardDelivery.origin}${appConfig.services.cardDeliveryMS.healthPath}`,
      method: 'get',
      statusCode: 200,
      responseBody: {
        status: 'UP',
      },
    });

    return request(app.getHttpServer()).get('/health/readiness').expect(200);
  });

});
