import type { Knex } from "knex";
import path from "path";

const config: { [key: string]: Knex.Config } = {
  development: {
    client: "better-sqlite3",
    connection: {
      filename: path.join(__dirname, "data", "trimem.db"),
    },
    useNullAsDefault: true,
    migrations: {
      directory: path.join(__dirname, "src", "db", "migrations"),
      extension: "ts",
    },
  },
  test: {
    client: "better-sqlite3",
    connection: {
      filename: ":memory:",
    },
    useNullAsDefault: true,
    migrations: {
      directory: path.join(__dirname, "src", "db", "migrations"),
      extension: "ts",
    },
  },
};

export default config;
module.exports = config;
