import { Module } from '@nestjs/common';
import { CardDeliveryController } from './card-delivery/controllers/card-delivery.controller';
import { CardDeliveryService } from './card-delivery/services/card-delivery.service';

@Module({
  controllers: [CardDeliveryController],
  providers: [CardDeliveryService],
})
export class CardDeliveryModule {}
