import { config } from "dotenv";

// Load environment variables from .env
config();

export const {
  PORT = 5000,
  JWT_SECRET,
  NODE_ENV,

  // Database config
  DB_HOST,
  DB_USER,
  DB_PASSWORD,
  DB_NAME,
  WAAFI_FORCE_SUCCESS,
  WAAFI_MERCHANT_UID,
  WAAFI_API_USER_ID,
  WAAFI_API_KEY,
  WAAFI_BASE_URL,
  WAAFI_CURRENCY,
} = process.env;
