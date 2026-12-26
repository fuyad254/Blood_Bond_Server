import 'dotenv/config';

const getEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};
export const env = {
  PORT: Number(process.env.PORT ?? 5000),
  DATABASE_URL: process.env.MONGODB_URI as string,
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY as string,
  Gemini_API_Key: process.env.Gemini_API_Key as string,
};