import { ApiProperty } from '@nestjs/swagger';

export class CardDeliveryResponseType {
  @ApiProperty({ description: 'Raw upstream response (temporary)', type: Object })
  data: any;
}
