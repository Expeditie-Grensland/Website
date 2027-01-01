import { loadEnvFile } from "node:process";
import sodium from "sodium-native";
import { z } from "zod";

try {
  loadEnvFile();
} catch (err) {
  if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
}

const configSchemas = z.object({
  environment: z
    .object({
      NODE_ENV: z.enum(["production", "development"]).default("development"),
    })
    .transform((env) => env.NODE_ENV),

  server: z
    .object({
      EG_PORT: z.coerce.number().int().min(1024).max(65535),
    })
    .transform((env) => ({ port: env.EG_PORT })),

  devSsl: z
    .object({
      EG_DEV_SSL_KEY: z.string().optional(),
      EG_DEV_SSL_CERT: z.string().optional(),
    })
    .transform((env) =>
      env.EG_DEV_SSL_KEY && env.EG_DEV_SSL_CERT
        ? {
            key: env.EG_DEV_SSL_KEY,
            cert: env.EG_DEV_SSL_CERT,
          }
        : null
    ),

  files: z
    .object({
      EG_FILES_BASE_URL: z.string(),
    })
    .transform((env) => ({ baseUrl: env.EG_FILES_BASE_URL })),

  s3: z
    .object({
      EG_S3_ENDPOINT: z.string().startsWith("https://"),
      EG_S3_REGION: z.string(),
      EG_S3_ACCESS_KEY_ID: z.string(),
      EG_S3_ACCESS_SECRET: z.string(),
      EG_S3_BUCKET: z.string(),
    })
    .transform((env) => ({
      endpoint: env.EG_S3_ENDPOINT,
      region: env.EG_S3_REGION,
      accessKeyId: env.EG_S3_ACCESS_KEY_ID,
      accessSecret: env.EG_S3_ACCESS_SECRET,
      bucket: env.EG_S3_BUCKET,
    })),

  db: z
    .object({
      EG_DB_URL: z.string().startsWith("postgres://"),
    })
    .transform((env) => ({ url: env.EG_DB_URL })),

  crypto: z
    .object({
      EG_SECRET_KEY: z
        .base64()
        .transform((s) => Buffer.from(s, "base64"))
        .refine((buf) => buf.length === sodium.crypto_secretbox_KEYBYTES, {
          message: `Sleutel moet ${sodium.crypto_secretbox_KEYBYTES} bytes lang zijn`,
        }),
    })
    .transform((env) => ({ secretKey: env.EG_SECRET_KEY })),

  umami: z
    .object({
      EG_UMAMI_SCRIPT_URL: z.string().startsWith("https://").optional(),
      EG_UMAMI_WEBSITE_ID: z.string().length(36).optional(),
    })
    .transform((env) =>
      env.EG_UMAMI_SCRIPT_URL && env.EG_UMAMI_WEBSITE_ID
        ? {
            scriptUrl: env.EG_UMAMI_SCRIPT_URL,
            websiteId: env.EG_UMAMI_WEBSITE_ID,
          }
        : null
    ),

  mapbox: z
    .object({
      EG_MAPBOX_TOKEN: z.string().startsWith("pk."),
    })
    .transform((env) => ({ token: env.EG_MAPBOX_TOKEN })),

  pwChange: z
    .object({
      EG_PWCHANGE: z.string().optional(),
    })
    .transform((env) => (env.EG_PWCHANGE ? { path: env.EG_PWCHANGE } : null)),
});

type ConfigName = keyof z.output<typeof configSchemas>;

const parsedConfigs: {
  [Name in ConfigName]?: z.output<typeof configSchemas>[Name];
} = {};

const dutchZodErrorMap = z.locales.nl().localeError;

const getConfig = <Name extends ConfigName>(name: Name) => {
  if (parsedConfigs[name] !== undefined) return parsedConfigs[name];

  type Schema = z.ZodType<z.output<typeof configSchemas>[Name]>;
  const schema = configSchemas.shape[name] as unknown as Schema;

  const { success, error, data } = schema.safeParse(process.env, {
    error: dutchZodErrorMap,
  });
  if (!success) {
    throw new Error(
      `Ongeldige configuratie (${name}):\n${z.prettifyError(error)}`,
      { cause: error }
    );
  }
  parsedConfigs[name] = data;
  return data;
};

export const getNodeEnv = () => getConfig("environment");
export const getServerConfig = () => getConfig("server");
export const getDevSslConfig = () => getConfig("devSsl");
export const getFilesConfig = () => getConfig("files");
export const getS3Config = () => getConfig("s3");
export const getDbConfig = () => getConfig("db");
export const getCryptoConfig = () => getConfig("crypto");
export const getUmamiConfig = () => getConfig("umami");
export const getMapboxConfig = () => getConfig("mapbox");
export const getPwChangeConfig = () => getConfig("pwChange");
