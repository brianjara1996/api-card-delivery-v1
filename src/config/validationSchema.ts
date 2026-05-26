import Joi, { ObjectSchema } from 'joi';
import { validateSchemaForApiProgram } from '@tiimiit-nestjs-toolkit/paas';

export const validationSchema: ObjectSchema<any> = validateSchemaForApiProgram({
  TEST_KEY: Joi.string().optional(),
  CARD_DELIVERY_MS_BASE_URL: Joi.string().required(),
  CARD_DELIVERY_MS_BASE_URL_LIVENESS: Joi.string().required(),
  SKIP_HEALTH_CHECKS: Joi.string().optional(),
});
