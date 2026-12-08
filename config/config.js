require("dotenv").config();

const development = {
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  dialect: process.env.DB_DIALECT || "postgres",
};


const productionDatabaseUrl =
  process.env.POSTGRES_URL ||
  process.env.DATABASE_URL;

const production = productionDatabaseUrl
  ? {
      use_env_variable: process.env.POSTGRES_URL
        ? "POSTGRES_URL"
        : "DATABASE_URL",
      dialect: "postgres",
      dialectOptions: {
        ssl: {
          rejectUnauthorized: false
        }
      }
    }
  : {
      username: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      dialect: process.env.DB_DIALECT || "postgres",
      dialectOptions: process.env.DB_SSL === "true"
        ? {
            ssl: {
              rejectUnauthorized: false
            }
          }
        : {}
    };

module.exports = {
  development,
  production
};