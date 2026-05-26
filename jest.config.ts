import { jestConfig } from '@tiimiit-nestjs-toolkit/commons';
import type { Config } from 'jest';
import * as dotenv from 'dotenv';

process.env.NODE_ENV = 'test';

dotenv.config({
  path: '.env.test',
});

const config: Config = {
  ...jestConfig({ minCoveragePercent: 0 }),
  globalSetup: './jest.globalSetup.ts',
  globalTeardown: './jest.globalTeardown.ts',
  transformIgnorePatterns: ['node_modules/(?!(uuid)/)'],
};

export default config;