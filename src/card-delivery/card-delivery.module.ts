import { Module } from '@nestjs/common';
import { CardDeliveryController } from './controllers/card-delivery.controller';
import { CardDeliveryService } from './services/card-delivery.service';

@Module({
  controllers: [CardDeliveryController],
  providers: [CardDeliveryService],
})
export class CardDeliveryModule {}
