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
import { CreateUserDto, UpdateUserDto } from '../src/users/dtos/user.dto';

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

  it('(GET) /', async () => {
    return request(app.getHttpServer()).get('/').expect(200).expect('Hello World!');
  });

  it('(GET) /test-env - with headers', async () => {
    createMock({
      url: appConfig.services.accessValidationAPI.url,
      method: 'get',
      statusCode: 200,
      options: {
        encodedQueryParams: true,
      },
      queryParams: {
        cuit_applicant,
        api_name,
        http_verb: 'GET',
        api_resource: '/test-env',
        api_version,
        identifier,
        cuit_owner: '',
      },
      responseBody: readFixtureFile('../fixtures/accessValidation/validation-response-200.json'),
    });

    return request(app.getHttpServer())
      .get('/test-env')
      .set('x-apip-cuit', cuit_applicant)
      .send({
        identifier,
      })
      .expect(200)
      .expect('testKeyEnv-test');
  });

  it('(GET) /test-env - Unauthorized with headers', async () => {
    const cuit_applicant = '20-11457934-9';
    const identifier = '008';
    createMock({
      url: appConfig.services.accessValidationAPI.url,
      method: 'get',
      statusCode: 404,
      options: {
        encodedQueryParams: true,
      },
      queryParams: {
        cuit_applicant,
        api_name,
        http_verb: 'GET',
        api_resource: '/test-env',
        api_version,
        identifier,
        cuit_owner: '',
      },
      responseBody: readFixtureFile('../fixtures/accessValidation/validation-response-404.json'),
    });

    return request(app.getHttpServer())
      .get('/test-env')
      .set('x-apip-cuit', cuit_applicant)
      .send({
        identifier,
      })
      .expect(401);
  });

  it('(GET) /my-util', async () => {
    createMock({
      url: appConfig.services.accessValidationAPI.url,
      method: 'get',
      statusCode: 200,
      options: {
        encodedQueryParams: true,
      },
      queryParams: {
        cuit_applicant,
        api_name,
        http_verb: 'GET',
        api_resource: '/my-util',
        api_version,
        identifier,
        cuit_owner: '',
      },
      responseBody: readFixtureFile('../fixtures/accessValidation/validation-response-200.json'),
    });
    return request(app.getHttpServer())
      .get('/my-util')
      .set('x-apip-cuit', cuit_applicant)
      .set('identifier', identifier)
      .expect(200)
      .expect('this is an util');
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

    return request(app.getHttpServer()).get('/health/readiness').expect(200);
  });

  it('(GET) /characters', async () => {
    createMock({
      url: appConfig.services.accessValidationAPI.url,
      method: 'get',
      statusCode: 200,
      options: {
        encodedQueryParams: true,
      },
      queryParams: {
        cuit_applicant,
        api_name,
        http_verb: 'GET',
        api_resource: '/characters',
        api_version,
        identifier,
        cuit_owner: '',
      },
      responseBody: readFixtureFile('../fixtures/accessValidation/validation-response-200.json'),
    });
    return request(app.getHttpServer())
      .get('/characters')
      .set('x-apip-cuit', cuit_applicant)
      .set('identifier', identifier)
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty('info');
        expect(res.body).toHaveProperty('results');
      });
  });

  it('(GET) /characters - with query params', async () => {
    createMock({
      url: appConfig.services.accessValidationAPI.url,
      method: 'get',
      statusCode: 200,
      options: {
        encodedQueryParams: true,
      },
      queryParams: {
        cuit_applicant,
        api_name,
        http_verb: 'GET',
        api_resource: '/characters',
        api_version,
        identifier,
        cuit_owner: '',
      },
      responseBody: readFixtureFile('../fixtures/accessValidation/validation-response-200.json'),
    });
    return request(app.getHttpServer())
      .get('/characters')
      .set('x-apip-cuit', cuit_applicant)
      .set('identifier', identifier)
      .query({ name: 'morty' })
      .query({ status: 'alive' })
      .query({ gender: 'female' })
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty('info');
        expect(res.body.info).toHaveProperty('count');
        expect(res.body.info).toHaveProperty('pages');
        expect(res.body.info).toHaveProperty('next');
        expect(res.body.info).toHaveProperty('prev');
        expect(res.body).toHaveProperty('results');
        expect(res.body.results.length).toBeGreaterThan(0);
      });
  });

  it('(GET) /characters - with invalid query params', async () => {
    createMock({
      url: appConfig.services.accessValidationAPI.url,
      method: 'get',
      statusCode: 200,
      options: {
        encodedQueryParams: true,
      },
      queryParams: {
        cuit_applicant,
        api_name,
        http_verb: 'GET',
        api_resource: '/characters',
        api_version,
        identifier,
        cuit_owner: '',
      },
      responseBody: readFixtureFile('../fixtures/accessValidation/validation-response-200.json'),
    });
    return request(app.getHttpServer())
      .get('/characters')
      .set('x-apip-cuit', cuit_applicant)
      .set('identifier', identifier)
      .query({ page: 1000 })
      .query({ name: 'morty' })
      .query({ status: 'alive' })
      .query({ gender: 'female' })
      .expect(404);
  });

  it('(GET) /users', async () => {
    createMock({
      url: appConfig.services.accessValidationAPI.url,
      method: 'get',
      statusCode: 200,
      options: {
        encodedQueryParams: true,
      },
      queryParams: {
        cuit_applicant,
        api_name,
        http_verb: 'GET',
        api_resource: '/users',
        api_version,
        identifier,
        cuit_owner: '',
      },
      responseBody: readFixtureFile('../fixtures/accessValidation/validation-response-200.json'),
    });
    return request(app.getHttpServer())
      .get('/users')
      .set('x-apip-cuit', cuit_applicant)
      .set('identifier', identifier)
      .expect(200)
      .expect((res) => {
        expect(res.body).toEqual(expect.any(Object));
        expect(res.body).toHaveProperty('data');
        expect(res.body.data.length).toBeGreaterThan(0);
        expect(res.body.data).toHaveLength(10);
        expect(res.body).toHaveProperty('meta');
        expect(res.body.meta).toHaveProperty('page');
        expect(res.body.meta).toHaveProperty('size');
        expect(res.body.meta).toHaveProperty('total');
        expect(res.body.meta).toHaveProperty('totalPages');
        expect(res.body.meta).toHaveProperty('hasNext');
        expect(res.body.meta).toHaveProperty('hasPrevious');
      });
  });

  it('(GET) /users?page=2&size=5 - with pagination', async () => {
    createMock({
      url: appConfig.services.accessValidationAPI.url,
      method: 'get',
      statusCode: 200,
      options: {
        encodedQueryParams: true,
      },
      queryParams: {
        cuit_applicant,
        api_name,
        http_verb: 'GET',
        api_resource: '/users',
        api_version,
        identifier,
        cuit_owner: '',
      },
      responseBody: readFixtureFile('../fixtures/accessValidation/validation-response-200.json'),
    });
    return request(app.getHttpServer())
      .get('/users?page=2&size=5')
      .set('x-apip-cuit', cuit_applicant)
      .set('identifier', identifier)
      .expect(200)
      .expect((res) => {
        expect(res.body).toEqual(expect.any(Object));
        expect(res.body).toHaveProperty('data');
        expect(res.body.data.length).toBeGreaterThan(0);
        expect(res.body.data).toHaveLength(5);
        expect(res.body).toHaveProperty('meta');
        expect(res.body.meta).toHaveProperty('page');
        expect(res.body.meta).toHaveProperty('size');
        expect(res.body.meta).toHaveProperty('total');
        expect(res.body.meta).toHaveProperty('totalPages');
        expect(res.body.meta).toHaveProperty('hasNext');
        expect(res.body.meta).toHaveProperty('hasPrevious');
      });
  });

  it('(GET) /users/:id', async () => {
    createMock({
      url: appConfig.services.accessValidationAPI.url,
      method: 'get',
      statusCode: 200,
      options: {
        encodedQueryParams: true,
      },
      queryParams: {
        cuit_applicant,
        api_name,
        http_verb: 'GET',
        api_resource: '/users/:id',
        api_version,
        identifier,
        cuit_owner: '',
      },
      responseBody: readFixtureFile('../fixtures/accessValidation/validation-response-200.json'),
    });
    return request(app.getHttpServer())
      .get(`/users/${userID}`)
      .set('x-apip-cuit', cuit_applicant)
      .set('identifier', identifier)
      .expect(200)
      .expect((res) => {
        expect(res.body).toEqual(expect.any(Object));
        expect(res.body).toHaveProperty('id');
        expect(res.body).toHaveProperty('email');
        expect(res.body).toHaveProperty('firstName');
        expect(res.body).toHaveProperty('lastName');
        expect(res.body).toHaveProperty('gender');
        expect(res.body).toHaveProperty('seniority');
        expect(res.body).toHaveProperty('experience');
      });
  });

  it('(POST) /users', async () => {
    const payload: CreateUserDto = {
      firstName: 'Juan',
      lastName: 'Perez',
      email: 'jperez@email.com',
      gender: 'male',
      seniority: 'trainee',
      experience: '',
    };

    createMock({
      url: appConfig.services.accessValidationAPI.url,
      method: 'get',
      statusCode: 200,
      options: {
        encodedQueryParams: true,
      },
      queryParams: {
        cuit_applicant,
        api_name,
        http_verb: 'POST',
        api_resource: '/users',
        api_version,
        identifier,
        cuit_owner: '',
      },
      responseBody: readFixtureFile('../fixtures/accessValidation/validation-response-200.json'),
    });

    return request(app.getHttpServer())
      .post('/users')
      .send(payload)
      .set('Accept', 'application/json')
      .set('x-apip-cuit', cuit_applicant)
      .set('identifier', identifier)
      .expect(201)
      .expect((res) => {
        expect(res.body).toEqual(expect.any(Object));
        expect(res.body).toHaveProperty('id');
        expect(res.body).toHaveProperty('email');
        expect(res.body).toHaveProperty('firstName');
        expect(res.body).toHaveProperty('lastName');
        expect(res.body).toHaveProperty('gender');
        expect(res.body).toHaveProperty('seniority');
        expect(res.body).toHaveProperty('experience');
        expect(res.body.email).toEqual(payload.email);
        expect(res.body.firstName).toEqual(payload.firstName);
        expect(res.body.lastName).toEqual(payload.lastName);
      });
  });

  it('(PUT) /users/:id', async () => {
    const payload: UpdateUserDto = {
      firstName: 'TestName',
      lastName: 'TestLastname',
      email: 'testmail@email.com',
    };

    createMock({
      url: appConfig.services.accessValidationAPI.url,
      method: 'get',
      statusCode: 200,
      options: {
        encodedQueryParams: true,
      },
      queryParams: {
        cuit_applicant,
        api_name,
        http_verb: 'PUT',
        api_resource: '/users/:id',
        api_version,
        identifier,
        cuit_owner: '',
      },
      responseBody: readFixtureFile('../fixtures/accessValidation/validation-response-200.json'),
    });

    return request(app.getHttpServer())
      .put(`/users/${userID}`)
      .send(payload)
      .set('Accept', 'application/json')
      .set('x-apip-cuit', cuit_applicant)
      .set('identifier', identifier)
      .expect(200)
      .expect((res) => {
        expect(res.body).toEqual(expect.any(Object));
        expect(res.body).toHaveProperty('id');
        expect(res.body).toHaveProperty('email');
        expect(res.body).toHaveProperty('firstName');
        expect(res.body).toHaveProperty('lastName');
        expect(res.body).toHaveProperty('gender');
        expect(res.body).toHaveProperty('seniority');
        expect(res.body).toHaveProperty('experience');
        expect(res.body.email).toEqual(payload.email);
        expect(res.body.firstName).toEqual(payload.firstName);
        expect(res.body.lastName).toEqual(payload.lastName);
      });
  });

  it('(DELETE) /users/:id', async () => {
    createMock({
      url: appConfig.services.accessValidationAPI.url,
      method: 'get',
      statusCode: 200,
      options: {
        encodedQueryParams: true,
      },
      queryParams: {
        cuit_applicant,
        api_name,
        http_verb: 'DELETE',
        api_resource: '/users/:id',
        api_version,
        identifier,
        cuit_owner: '',
      },
      responseBody: readFixtureFile('../fixtures/accessValidation/validation-response-200.json'),
    });
    return request(app.getHttpServer())
      .delete(`/users/${userID}`)
      .set('x-apip-cuit', cuit_applicant)
      .set('identifier', identifier)
      .expect(200)
      .expect((res) => {
        expect(res.body).toBeTruthy();
      });
  });
});
