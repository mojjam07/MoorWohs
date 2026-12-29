// Parse SUPABASE_DATABASE_URL or DATABASE_URL if provided
let dbConfig = {};
if (process.env.SUPABASE_DATABASE_URL) {
  const url = new URL(process.env.SUPABASE_DATABASE_URL);
  dbConfig = {
    DB_HOST: url.hostname.replace(/^\[|\]$/g, ""), // Strip IPv6 brackets
    DB_PORT: url.port,
    DB_NAME: url.pathname.slice(1), // Remove leading '/'
    DB_USER: url.username,
    DB_PASSWORD: url.password,
  };
} else if (process.env.DATABASE_URL) {
  const url = new URL(process.env.DATABASE_URL);
  dbConfig = {
    DB_HOST: url.hostname.replace(/^\[|\]$/g, ""), // Strip IPv6 brackets
    DB_PORT: url.port,
    DB_NAME: url.pathname.slice(1), // Remove leading '/'
    DB_USER: url.username,
    DB_PASSWORD: url.password,
  };
} else {
  dbConfig = {
    DB_HOST: process.env.DB_HOST || "localhost",
    DB_PORT: process.env.DB_PORT || 5432,
    DB_NAME: process.env.DB_NAME || "portfolio_db",
    DB_USER: process.env.DB_USER || "postgres",
    DB_PASSWORD: process.env.DB_PASSWORD || "password",
  };
}

// Helper to check if origin is allowed
const defaultAllowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "https://mojeed-rho.vercel.app",
  "https://mojjam.space",
  "https://www.mojjam.space",
];

const configuredOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = new Set([
  ...defaultAllowedOrigins,
  ...configuredOrigins,
]);

const isAllowedOrigin = (origin) => {
  if (!origin) return true;

  try {
    const normalized = new URL(origin).origin;
    if (allowedOrigins.has(normalized)) return true;

    const hostname = new URL(origin).hostname;
    return hostname === "vercel.app" || hostname.endsWith(".vercel.app");
  } catch (_) {
    return false;
  }
};

// CORS callback function for cors middleware (required signature: origin, callback)
const corsOptionsDelegate = (origin, callback) => {
  // Allow requests with no origin (like mobile apps or curl requests)
  callback(null, isAllowedOrigin(origin));
};

const config = {
  PORT: process.env.PORT || 5000,
  CORS_ORIGINS: corsOptionsDelegate, // Use callback format for cors middleware
  RATE_LIMIT_WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: 100, // limit each IP to 100 requests per windowMs
  CONTACT_RATE_LIMIT_WINDOW_MS: 60 * 60 * 1000, // 1 hour
  CONTACT_RATE_LIMIT_MAX_REQUESTS: 5, // limit each IP to 5 contact submissions per hour
  ...dbConfig,
  // Supabase configuration
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  // Email configuration
  EMAIL_HOST: process.env.EMAIL_HOST || "smtp.gmail.com",
  EMAIL_PORT: process.env.EMAIL_PORT || 587,
  EMAIL_USER: process.env.EMAIL_USER,
  EMAIL_PASS: process.env.EMAIL_PASS,
  EMAIL_FROM: process.env.EMAIL_FROM,
  ADMIN_EMAIL: process.env.ADMIN_EMAIL,
  // Cloudinary configuration
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
};

// Validate required Supabase keys
const supabaseConfigValidation = () => {
  const errors = [];

  if (!config.SUPABASE_URL) {
    errors.push("SUPABASE_URL is not set");
  }
  if (!config.SUPABASE_ANON_KEY) {
    errors.push("SUPABASE_ANON_KEY is not set");
  }
  if (!config.SUPABASE_SERVICE_ROLE_KEY) {
    errors.push(
      "SUPABASE_SERVICE_ROLE_KEY is not set - admin operations will fail due to RLS policies",
    );
  }

  if (errors.length > 0) {
    console.warn("⚠️  Supabase Configuration Warnings:");
    errors.forEach((err) => console.warn(`   - ${err}`));
    console.warn("   Set these environment variables for full functionality\n");
  } else {
    console.log("✓ Supabase configuration validated");
  }
};

// Run validation on module load
supabaseConfigValidation();

module.exports = config;
