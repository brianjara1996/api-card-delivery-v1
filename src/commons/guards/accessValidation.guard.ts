import {
  Injectable,
  CanActivate,
  ExecutionContext,
  Inject,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { HttpClientService } from '@tiimiit-nestjs-toolkit/http-client';
import { IS_PUBLIC_KEY, Typings, LoggingService } from '@tiimiit-nestjs-toolkit/paas';
import { Request } from 'express';

@Injectable()
export class AccessValidationGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly configService: ConfigService,
    @Inject(HttpClientService) private readonly httpClient: HttpClientService,
    @Inject(LoggingService) private readonly logging: LoggingService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.get<boolean>(IS_PUBLIC_KEY, context.getHandler());

    if (isPublic) {
      return true;
    }

    const { proxy, services }: Typings.AppConfig =
      this.configService.get<Typings.AppConfig>('config');

    if (!proxy || !proxy.apiName || !proxy.apiVersion) {
      this.logging.error(
        'Proxy configuration is missing in app config',
        AccessValidationGuard.name,
      );
      throw new BadRequestException('Proxy configuration is missing in app config');
    }

    if (!services || !services.accessValidationAPI) {
      this.logging.error(
        'Access validation service configuration is missing in app config',
        AccessValidationGuard.name,
      );
      throw new BadRequestException(
        'Access validation service configuration is missing in app config',
      );
    }

    const request: Request = context.switchToHttp().getRequest();
    const allowedAccess = await this.validation(request);

    /* istanbul ignore next */
    if (allowedAccess?.statusCode === '200') {
      return true;
    }
  }

  private async validation(request: Partial<Request>): Promise<any> {
    try {
      /* istanbul ignore next */
      const { headers = {}, query = {}, body = {}, method, route } = request;

      const { services, proxy }: Typings.AppConfig =
        this.configService.get<Typings.AppConfig>('config');

      /* istanbul ignore next */
      const params = {
        cuit_applicant: headers?.['x-apip-cuit'],
        api_name: proxy.apiName,
        api_version: proxy.apiVersion,
        http_verb: method.toUpperCase(),
        api_resource: route?.path ?? '',
        identifier: headers?.['identifier'] ?? query?.['identifier'] ?? body?.['identifier'] ?? '',
        cuit_owner: headers?.['cuit_owner'] ?? query?.['cuit_owner'] ?? body?.['cuit_owner'] ?? '',
      };

      const { data } = await this.httpClient.get(encodeURI(services.accessValidationAPI.url), {
        params,
      });

      /* istanbul ignore next */
      return data;
    } catch (error) {
      /* istanbul ignore next */
      throw new UnauthorizedException(error.response.data, error.response.status);
    }
  }
}
