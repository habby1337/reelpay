export const requiredEnvVars = () => ['DB_NAME', 'DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_CONN_OPTIONS'];
export function cleanEnvVars(envs: string[]) {
  envs.forEach(env => {
    delete process.env[env];
  });
}