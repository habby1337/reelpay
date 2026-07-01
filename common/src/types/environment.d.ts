declare global {
  namespace NodeJS {
    interface ProcessEnv {
      LOGGER_LEVEL?: 'INFO' | 'DEBUG' | 'WARN' | 'ERROR';
      LOGGER_NAME?: string;
      npm_package_name?: string;
      DB_HOST?: string;
      DB_PORT?: string;
      DB_USER?: string;
      DB_PASSWORD?: string;
      DB_PASSWORD_FILE?: string;
      DB_NAME?: string;
      DB_CONN_OPTIONS?: string;
    }
  }
}
export {};