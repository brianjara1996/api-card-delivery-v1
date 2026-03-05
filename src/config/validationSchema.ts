import Joi, { ObjectSchema } from 'joi';
import { validateSchemaForApiProgram } from '@tiimiit-nestjs-toolkit/paas';

export const validationSchema: ObjectSchema<any> = validateSchemaForApiProgram({
  TEST_KEY: Joi.string().optional(),
  RICK_AND_MORTY_API_URL: Joi.string().required(),
  RICK_AND_MORTY_API_URL_LIVENESS: Joi.string().required(),
  CARD_DELIVERY_MS_BASE_URL: Joi.string().required(),
  SKIP_HEALTH_CHECKS: Joi.string().optional(),
});
