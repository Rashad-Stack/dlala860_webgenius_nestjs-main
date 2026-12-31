interface Config {
  port: string;
  databaseUrl: string;
  default_admin_email: string;
  default_admin_password: string;
  jwt_secret: string;
}

const config: Config = {
  port: process.env.PORT || '5050',
  databaseUrl: process.env.DATABASE_URL || '',
  default_admin_email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@admin',
  default_admin_password: process.env.DEFAULT_ADMIN_PASSWORD || 'password',
  jwt_secret: process.env.JWT_SECRET || 'default_secret',
};

// Validate required environment variables
const requiredEnvVars = [
  'PORT',
  'DATABASE_URL',
  'DEFAULT_ADMIN_EMAIL',
  'DEFAULT_ADMIN_PASSWORD',
  'JWT_SECRET',
] as const;

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

export default config;
