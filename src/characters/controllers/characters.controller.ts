import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { AccessValidationGuard } from '../../commons/guards/accessValidation.guard';

import { FilterCharacter } from '../dtos/character.dto';
import { CharactersService } from '../services/characters.service';

@ApiTags('Characters')
@Controller('characters')
@UseGuards(AccessValidationGuard)
export class CharactersController {
  constructor(private readonly characterService: CharactersService) {}

  @Get()
  @ApiOperation({ summary: 'Get character' })
  async getCharacter(@Query() params?: FilterCharacter): Promise<any> {
    return this.characterService.getCharacter(params);
  }
}
