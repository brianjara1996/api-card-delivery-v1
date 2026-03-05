import { Controller, Get, UseGuards } from '@nestjs/common';
import { Public, Roles } from '@tiimiit-nestjs-toolkit/paas';

import { AccessValidationGuard } from './commons/guards/accessValidation.guard';

import { AppService } from './app.service';

@Controller()
@UseGuards(AccessValidationGuard)
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @Public()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('test-env')
  @Roles('user', 'admin')
  getTestEnv(): string {
    return this.appService.getTestEnv();
  }

  @Get('my-util')
  getMyUtil() {
    return this.appService.getMyCustomUtil();
  }
}
