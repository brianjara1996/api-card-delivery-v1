import { Test } from '@nestjs/testing';
import { BadRequestException, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { HttpClientService } from '@tiimiit-nestjs-toolkit/http-client';
import { LoggingService } from '@tiimiit-nestjs-toolkit/paas';
import { mock } from 'jest-mock-extended';

import { AccessValidationGuard } from '../guards/accessValidation.guard';

// Fixtures
import ResACV200 from '../../../fixtures/accessValidation/validation-response-200.json';
import ResACV404 from '../../../fixtures/accessValidation/validation-response-404.json';

const validConfig = {
  proxy: { apiName: process.env.PROXY_API_NAME, apiVersion: process.env.PROXY_API_VERSION },
  services: { accessValidationAPI: { url: 'http://test.url/validation' } },
};

const acvParamsSuccess = {
  cuit_applicant: '20-29205618-5',
  api_name: validConfig.proxy.apiName,
  api_version: validConfig.proxy.apiVersion,
  http_verb: 'GET',
  api_resource: '/test-env',
  identifier: '077',
  cuit_owner: '20-29205618-5',
};

const acvParamsError = {
  ...acvParamsSuccess,
  cuit_applicant: '20-11457934-9',
  identifier: '008',
  cuit_owner: '20-11457934-9',
};

describe('AccessValidationGuard', () => {
  let guard: AccessValidationGuard;
  let reflector: Reflector;
  let configService: ConfigService;
  let httpClientService: HttpClientService;
  let loggingService: LoggingService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        AccessValidationGuard,
        { provide: Reflector, useValue: { get: jest.fn() } },
        { provide: ConfigService, useValue: { get: jest.fn() } },
        { provide: HttpClientService, useValue: { get: jest.fn() } },
        { provide: LoggingService, useValue: { error: jest.fn() } },
      ],
    }).compile();

    guard = moduleRef.get<AccessValidationGuard>(AccessValidationGuard);
    reflector = moduleRef.get<Reflector>(Reflector);
    configService = moduleRef.get<ConfigService>(ConfigService);
    httpClientService = moduleRef.get<HttpClientService>(HttpClientService);
    loggingService = moduleRef.get<LoggingService>(LoggingService);
  });

  it('should be defined guard', async () => {
    expect(guard).toBeDefined();
  });

  it('should allow access if handler is public', async () => {
    jest.spyOn(reflector, 'get').mockReturnValue(true);
    const context = mock<ExecutionContext>();
    context.getHandler.mockReturnValue({} as any);
    const result = await guard.canActivate(context);

    expect(result).toBeTruthy();
    expect(reflector.get).toHaveBeenCalledTimes(1);
  });

  it('should throw BadRequestException if app or proxy config is missing', async () => {
    jest.spyOn(reflector, 'get').mockReturnValue(false);
    jest.spyOn(configService, 'get').mockReturnValue({});
    const context = mock<ExecutionContext>();
    await expect(guard.canActivate(context)).rejects.toThrow(BadRequestException);
    expect(loggingService.error).toHaveBeenCalledWith(
      'Proxy configuration is missing in app config',
      AccessValidationGuard.name,
    );
  });

  it('should throw BadRequestException if access validation service config is missing', async () => {
    jest.spyOn(reflector, 'get').mockReturnValue(false);
    jest.spyOn(configService, 'get').mockReturnValue({
      proxy: validConfig.proxy,
      services: {},
    });
    const context = mock<ExecutionContext>();
    await expect(guard.canActivate(context)).rejects.toThrow(BadRequestException);
    expect(loggingService.error).toHaveBeenCalledWith(
      'Access validation service configuration is missing in app config',
      AccessValidationGuard.name,
    );
  });

  it('should allow access if HTTP validation service returns 200 status code', async () => {
    jest.spyOn(reflector, 'get').mockReturnValue(false);
    jest.spyOn(configService, 'get').mockReturnValue(validConfig);
    jest.spyOn(httpClientService, 'get').mockResolvedValue({
      data: ResACV200,
      status: 200,
      statusText: 'OK',
    } as any);

    const context = {
      getClass: jest.fn(),
      getHandler: jest.fn(),
      switchToHttp: jest.fn(() => ({
        getRequest: jest.fn().mockReturnValue({
          headers: {
            'x-apip-cuit': acvParamsSuccess.cuit_applicant,
            identifier: acvParamsSuccess.identifier,
            cuit_owner: acvParamsSuccess.cuit_owner,
          },
          method: acvParamsSuccess.http_verb,
          route: {
            path: acvParamsSuccess.api_resource,
          },
        }),
      })),
    } as any;

    await expect(guard.canActivate(context)).resolves.toBe(true);
  });

  it('should throw UnauthorizedException if HTTP validation service returns error', async () => {
    jest.spyOn(reflector, 'get').mockReturnValue(false);
    jest.spyOn(configService, 'get').mockReturnValue(validConfig);
    jest.spyOn(httpClientService, 'get').mockRejectedValue({
      response: {
        data: ResACV404,
        status: 404,
        statusText: 'Not Found',
      },
    } as any);

    const context = {
      getClass: jest.fn(),
      getHandler: jest.fn(),
      switchToHttp: jest.fn(() => ({
        getRequest: jest.fn().mockReturnValue({
          headers: {
            'x-apip-cuit': acvParamsError.cuit_applicant,
            identifier: acvParamsError.identifier,
            cuit_owner: acvParamsError.cuit_owner,
          },
          method: acvParamsError.http_verb,
          route: {
            path: acvParamsError.api_resource,
          },
        }),
      })),
    } as any;

    await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
  });
});
