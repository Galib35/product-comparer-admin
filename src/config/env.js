/**
 * Centralised environment configuration.
 * All environment variables consumed by the app should be read here.
 */

const env = {
  API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || 'https://product-comparer-backend-hrka.onrender.com/'
};

export default env;
