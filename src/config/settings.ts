export const config = {
  api: {
    baseUrl: import.meta.env.VITE_API_URL || "http:
  },
  hume: {
    apiKey: import.meta.env.VITE_HUME_API_KEY,
    configId: import.meta.env.VITE_HUME_CONFIG_ID,
    secretKey: import.meta.env.VITE_HUME_SECRET_KEY,
  },
  app: {
    name: "AI Career Coach",
    version: "1.0.0",
    isDevelopment: import.meta.env.DEV,
    isProduction: import.meta.env.PROD,
  },
};

export const log = {
  info: (message: string, ...args: any[]) => {
    if (config.app.isDevelopment) {
      console.log(`[INFO] ${message}`, ...args);
    }
  },
  warn: (message: string, ...args: any[]) => {
    if (config.app.isDevelopment) {
      console.warn(`[WARN] ${message}`, ...args);
    }
  },
  error: (message: string, ...args: any[]) => {
    console.error(`[ERROR] ${message}`, ...args);
  },
  debug: (message: string, ...args: any[]) => {
    if (config.app.isDevelopment) {
      console.debug(`[DEBUG] ${message}`, ...args);
    }
  },
};

export default config;
