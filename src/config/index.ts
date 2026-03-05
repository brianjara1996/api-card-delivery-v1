import { registerAs } from '@nestjs/config';

export default registerAs('config', () => ({
  params: {
    testEnv: process.env.TEST_ENV,
  },

  services: {
    cardDeliveryMs: {
      baseUrl: process.env.CARD_DELIVERY_MS_BASE_URL,
      timeoutMs: Number(3000),
    },
  },
}));
export { default as config } from './configuration';
export * from './environments';
export * from './validationSchema';

