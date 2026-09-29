// TypeScript типы для environment variables

declare namespace NodeJS {
  interface ProcessEnv {
    ADMIN_PASSWORD_HASH: string;
    NODE_ENV: 'development' | 'production' | 'test';
    
