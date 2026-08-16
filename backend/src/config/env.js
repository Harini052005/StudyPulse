import dotenv from 'dotenv';

dotenv.config();

const defaults = {
  PORT: '5000',
  NODE_ENV: 'development',
  DB_HOST: 'localhost',
  DB_PORT: '3306',
  DB_USER: 'root',
  DB_PASSWORD: '',
  DB_NAME: 'studypulse_db',
  JWT_SECRET: 'studypulse_super_secret_key_2026',
  JWT_EXPIRES_IN: '7d',
  CORS_ORIGIN: '*'
};

export const env = new Proxy(defaults, {
  get(target, prop) {
    dotenv.config({ override: true });
    
    if (prop === 'DB_PORT') {
      return parseInt(process.env.DB_PORT || target.DB_PORT, 10);
    }
    if (prop === 'PORT') {
      return parseInt(process.env.PORT || target.PORT, 10);
    }
    if (prop === 'DB_PASSWORD') {
      return process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : target.DB_PASSWORD;
    }

    return process.env[prop] !== undefined ? process.env[prop] : target[prop];
  }
});
