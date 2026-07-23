import dotenv from "dotenv";

dotenv.config();

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
}

export const env = {
  port: requireEnv("PORT"),

  mongoUri: requireEnv("MONGO_URI"),

  jwt: {
    accessSecret: requireEnv("JWT_ACCESS_SECRET"),
    refreshSecret: requireEnv("JWT_REFRESH_SECRET"),
    accessExpires: requireEnv("JWT_ACCESS_EXPIRES"),
    refreshExpires: requireEnv("JWT_REFRESH_EXPIRES"),
  },

  smtp: {
    host: requireEnv("SMTP_HOST"),
    port: Number(requireEnv("SMTP_PORT")),
    user: requireEnv("SMTP_USER"),
    pass: requireEnv("SMTP_PASS"),
    from: requireEnv("SMTP_FROM"),
  },

  adminSeed: {
    name: requireEnv("ADMIN_NAME"),
    email: requireEnv("ADMIN_EMAIL"),
    password: requireEnv("ADMIN_PASSWORD"),
  },
};
