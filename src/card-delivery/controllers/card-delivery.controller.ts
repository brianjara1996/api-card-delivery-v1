import { Controller, Get, Headers, HttpCode, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AccessValidationGuard } from '../../commons/guards/accessValidation.guard';
import { ErrorsType } from '../../commons/entities/errors.entity';

import { CardDeliveryService } from '../services/card-delivery.service';
import { CardDeliveryQueryDto } from '../dto/card-delivery.query.dto';
import { CardDeliveryResponseType } from '../entities/CardDeliveryResponse_Type.entity';

@Controller('card_delivery')
@UseGuards(AccessValidationGuard)
export class CardDeliveryController {
  constructor(private readonly service: CardDeliveryService) {}

  @Get('/')
  @ApiTags('card_delivery')
  @ApiOperation({
    description: 'Returns card delivery information',
  })
  @HttpCode(200)
  @ApiResponse({
    status: 200,
    description: 'OK',
    type: CardDeliveryResponseType,
  })
  @ApiResponse({ status: 400, type: ErrorsType })
  @ApiResponse({ status: 401, type: ErrorsType })
  @ApiResponse({ status: 404, type: ErrorsType })
  @ApiResponse({ status: 500, type: ErrorsType })
  @ApiParam({
    name: 'params',
    type: CardDeliveryQueryDto,
  })
  async search(
    @Query() params: CardDeliveryQueryDto,
    @Headers('authorization') authorization?: string,
  ) {
    return this.service.search(params, authorization);
  }
}