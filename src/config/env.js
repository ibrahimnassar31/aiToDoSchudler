const required = ['MONGO_URI', 'JWT_ACCESS_SECRET', 'DEFAULT_TIMEZONE'];

export function loadEnv() {
  required.forEach((key) => {
    if (!process.env[key]) {
      console.warn(`[env] Missing ${key}`);
    }
  });
}
