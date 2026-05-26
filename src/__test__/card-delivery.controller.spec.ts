import { Test, TestingModule } from '@nestjs/testing';

import { CardDeliveryController } from '../card-delivery/controllers/card-delivery.controller';
import { CardDeliveryService } from '../card-delivery/services/card-delivery.service';
import { CardDeliveryQueryDto } from '../card-delivery/dto/card-delivery.query.dto';
import { AccessValidationGuard } from '../commons/guards/accessValidation.guard';

describe('CardDeliveryController', () => {
  let controller: CardDeliveryController;
  let service: { search: jest.Mock };

  beforeEach(async () => {
    service = {
      search: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CardDeliveryController],
      providers: [
        {
          provide: CardDeliveryService,
          useValue: service,
        },
      ],
    })
      .overrideGuard(AccessValidationGuard)
      .useValue({
        canActivate: jest.fn(() => true),
      })
      .compile();

    controller = module.get<CardDeliveryController>(CardDeliveryController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call service.search with params and authorization header', async () => {
    const params: CardDeliveryQueryDto = {
      identificationNumber: '26091790',
      sequence_number: '300612457',
    };

    const authorization = 'Bearer test-token';
    const expectedResponse = { status: 'IN_TRANSIT' };

    service.search.mockResolvedValue(expectedResponse);

    const result = await controller.search(params, authorization);

    expect(service.search).toHaveBeenCalledTimes(1);
    expect(service.search).toHaveBeenCalledWith(params, authorization);
    expect(result).toEqual(expectedResponse);
  });

  it('should call service.search with undefined authorization when header is not sent', async () => {
    const params: CardDeliveryQueryDto = {
      identificationNumber: '26091790',
      sequence_number: '300612457',
    };

    const expectedResponse = { status: 'PENDING' };

    service.search.mockResolvedValue(expectedResponse);

    const result = await controller.search(params);

    expect(service.search).toHaveBeenCalledTimes(1);
    expect(service.search).toHaveBeenCalledWith(params, undefined);
    expect(result).toEqual(expectedResponse);
  });

  it('should propagate service errors', async () => {
    const params: CardDeliveryQueryDto = {
      identificationNumber: '26091790',
      sequence_number: '300612457',
    };

    const error = new Error('service failure');
    service.search.mockRejectedValue(error);

    await expect(controller.search(params, 'Bearer test-token')).rejects.toThrow(
      'service failure',
    );

    expect(service.search).toHaveBeenCalledWith(params, 'Bearer test-token');
  });
});