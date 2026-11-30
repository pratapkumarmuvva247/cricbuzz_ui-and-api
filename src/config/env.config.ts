import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/** Single source of truth for environment-driven settings. */
export const ENV = {
  BASE_URL: process.env.BASE_URL ?? 'https://www.cricbuzz.com',
  API_BASE_URL: process.env.API_BASE_URL ?? 'https://www.cricbuzz.com/api',
  REFERENCE_MATCH_ID: Number(process.env.REFERENCE_MATCH_ID ?? 177218),
  HEADLESS: (process.env.HEADLESS ?? 'true').toLowerCase() !== 'false',
  /** Desktop width is required: Cricbuzz hides the top nav and full team names below ~1024px. */
  UI_VIEWPORT: { width: 1440, height: 900 },
} as const;
