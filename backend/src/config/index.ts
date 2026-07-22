import dotenv from 'dotenv';

dotenv.config();

const isTest = process.env.NODE_ENV === 'test';
const env = process.env.NODE_ENV || 'development';

const databaseUrl = isTest
  ? process.env.DATABASE_URL_TEST || process.env.DATABASE_URL
  : process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    isTest
      ? 'DATABASE_URL_TEST or DATABASE_URL must be set for tests'
      : 'DATABASE_URL must be set (see backend/.env.example)'
  );
}

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  if (isTest) {
    // Tests may run without a full .env; use an isolated test-only secret.
    process.env.JWT_SECRET = 'test-only-jwt-secret-not-for-production';
  } else {
    throw new Error(
      'JWT_SECRET must be set in the environment (do not rely on an insecure default). See backend/.env.example'
    );
  }
}

export const config = {
  env,
  isTest,
  port: parseInt(process.env.PORT || '4000', 10),
  databaseUrl,
  jwt: {
    secret: process.env.JWT_SECRET as string,
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  },
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
};
