import { HttpException, Inject, Injectable } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { HttpClientService } from '@tiimiit-nestjs-toolkit/http-client';
import { config } from '../../config';

@Injectable()
export class CardDeliveryService {
  constructor(
    @Inject(config.KEY) private readonly appConfig: ConfigType<typeof config>,
    private readonly httpClient: HttpClientService,
  ) {}

  async search(query: Record<string, any>, authorization?: string) {
    try {
      const baseUrl = this.appConfig.services.cardDeliveryMS.url; 
      const timeout = 3000;

      const url = `${baseUrl}/v1/card_delivery`; 

      const { data } = await this.httpClient.get(url, {
        params: query,
        headers: authorization ? { authorization } : undefined,
        timeout,
      });

      return data;
    } catch (error: any) {
      const status = error?.response?.status ?? 500;
      const body =
        error?.response?.data ??
        error?.message ??
        { message: 'Upstream error' };

      throw new HttpException(body, status);
    }
  }
}
