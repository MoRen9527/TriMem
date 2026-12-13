import type { Knex } from "knex";
import path from "path";

const config: { [key: string]: Knex.Config } = {
  development: {
    client: "better-sqlite3",
    connection: {
      // 件①e（CTO 卷 §1.4 e）：库路径单一来源——DB_PATH 优先（与 src/config.dbPath 同笔）
      filename: process.env.DB_PATH ?? path.join(__dirname, "data", "trimem.db"),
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
