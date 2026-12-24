import "dotenv/config";

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function optionalEnv(name: string): string {
  return process.env[name] ?? "";
}

export const env = {
  mongoUri: requiredEnv("MONGODB_URI"),
  betterAuthSecret: requiredEnv("BETTER_AUTH_SECRET"),
  betterAuthUrl: requiredEnv("BETTER_AUTH_URL"),
  googleClientId: requiredEnv("GOOGLE_CLIENT_ID"),
  googleClientSecret: requiredEnv("GOOGLE_CLIENT_SECRET"),
  clientOrigin: requiredEnv("CLIENT_ORIGIN"),
  serverOrigin: requiredEnv("SERVER_ORIGIN"),
  port: Number(process.env.PORT ?? "4000"),

  imgbbApiKey: optionalEnv("IMGBB_API_KEY"),

  paymentGateway: optionalEnv("PAYMENT_GATEWAY"),
  sslcommerzStoreId: optionalEnv("SSLCOMMERZ_STORE_ID"),
  sslcommerzStorePassword: optionalEnv("SSLCOMMERZ_STORE_PASSWORD"),
  stripeSecretKey: optionalEnv("STRIPE_SECRET_KEY"),
  stripeWebhookSecret: optionalEnv("STRIPE_WEBHOOK_SECRET"),

  aiProvider: optionalEnv("AI_PROVIDER"),
  aiApiKey: optionalEnv("AI_API_KEY"),
  aiModel: optionalEnv("AI_MODEL"),
};
