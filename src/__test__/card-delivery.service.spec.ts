import { Test, TestingModule } from '@nestjs/testing';
import { HttpException } from '@nestjs/common';
import { HttpClientService } from '@tiimiit-nestjs-toolkit/http-client';

import { CardDeliveryService } from '../card-delivery//services/card-delivery.service';
import { config } from '../config';

describe('CardDeliveryService', () => {
  let service: CardDeliveryService;
  let httpClient: jest.Mocked<HttpClientService>;

  const mockAppConfig = {
    services: {
      cardDeliveryMS: {
        url: 'http://card-delivery-ms',
      },
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CardDeliveryService,
        {
          provide: config.KEY,
          useValue: mockAppConfig,
        },
        {
          provide: HttpClientService,
          useValue: {
            get: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CardDeliveryService>(CardDeliveryService);
    httpClient = module.get(HttpClientService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should call httpClient.get with query params and authorization header', async () => {
    const query = {
      card_id: '123',
      account_id: '456',
    };

    const authorization = 'Bearer test-token';

    const upstreamResponse = {
      data: {
        status: 'IN_TRANSIT',
      },
    };

    httpClient.get.mockResolvedValue(upstreamResponse as never);

    const result = await service.search(query, authorization);

    expect(httpClient.get).toHaveBeenCalledTimes(1);
    expect(httpClient.get).toHaveBeenCalledWith(
      'http://card-delivery-ms/v1/card_delivery',
      {
        params: query,
        headers: { authorization },
        timeout: 3000,
      },
    );
    expect(result).toEqual(upstreamResponse.data);
  });

  it('should call httpClient.get without authorization header when authorization is not provided', async () => {
    const query = {
      card_id: '123',
    };

    const upstreamResponse = {
      data: {
        status: 'PENDING',
      },
    };

    httpClient.get.mockResolvedValue(upstreamResponse as never);

    const result = await service.search(query);

    expect(httpClient.get).toHaveBeenCalledTimes(1);
    expect(httpClient.get).toHaveBeenCalledWith(
      'http://card-delivery-ms/v1/card_delivery',
      {
        params: query,
        headers: undefined,
        timeout: 3000,
      },
    );
    expect(result).toEqual(upstreamResponse.data);
  });

  it('should throw HttpException with upstream response data and status', async () => {
    const query = {
      card_id: '123',
    };

    const upstreamError = {
      response: {
        status: 404,
        data: {
          message: 'Not found',
        },
      },
    };

    httpClient.get.mockRejectedValue(upstreamError);

    await expect(service.search(query)).rejects.toThrow(HttpException);

    try {
      await service.search(query);
    } catch (error: any) {
      expect(error).toBeInstanceOf(HttpException);
      expect(error.getStatus()).toBe(404);
      expect(error.getResponse()).toEqual({ message: 'Not found' });
    }
  });

  it('should throw HttpException with message and 500 when upstream error has no response', async () => {
    const query = {
      card_id: '123',
    };

    const upstreamError = new Error('Network error');

    httpClient.get.mockRejectedValue(upstreamError);

    await expect(service.search(query)).rejects.toThrow(HttpException);

    try {
      await service.search(query);
    } catch (error: any) {
      expect(error).toBeInstanceOf(HttpException);
      expect(error.getStatus()).toBe(500);
      expect(error.getResponse()).toBe('Network error');
    }
  });

  it('should throw HttpException with default message when upstream error has no response and no message', async () => {
    const query = {
      card_id: '123',
    };

    const upstreamError = {};

    httpClient.get.mockRejectedValue(upstreamError);

    await expect(service.search(query)).rejects.toThrow(HttpException);

    try {
      await service.search(query);
    } catch (error: any) {
      expect(error).toBeInstanceOf(HttpException);
      expect(error.getStatus()).toBe(500);
      expect(error.getResponse()).toEqual({ message: 'Upstream error' });
    }
  });
});