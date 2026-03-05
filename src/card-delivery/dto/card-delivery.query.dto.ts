import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CardDeliveryQueryDto {
  @ApiProperty({ example: '26091790' })
  @IsString()
  @IsNotEmpty()
  identificationNumber: string;

  @ApiProperty({ example: '300612457' })
  @IsString()
  @IsNotEmpty()
  sequence_number: string;
}
