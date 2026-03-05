import { Inject, Injectable } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import {
  LoggingService,
  FormatService,
  DEFAULT_TIMEZONE_LOCALE,
} from '@tiimiit-nestjs-toolkit/paas';

import { UtilsService } from './utils/services/utils.service';

import { config } from './config';

@Injectable()
export class AppService {
  constructor(
    @Inject(config.KEY) private appConfig: ConfigType<typeof config>,
    @Inject(LoggingService) private logger: LoggingService,
    @Inject(FormatService) private formatService: FormatService,
    private utilsService: UtilsService,
  ) {}

  getHello(): string {
    /* istanbul ignore next */
    this.logger.log(
      `this is a log - Date: ${this.formatService.dateToISO({ date: new Date(), timezone: DEFAULT_TIMEZONE_LOCALE })}`,
    );
    return 'Hello World!';
  }

  getTestEnv(): string {
    return `${this.appConfig.params.testEnv}`;
  }

  getMyCustomUtil() {
    return this.utilsService.myCustomUtil();
  }
}
