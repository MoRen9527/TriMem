import knexLib from "knex";
import { config } from "../config";

// 测试环境使用 :memory:，由 knexfile test 配置覆盖
const knexConfig =
  process.env.NODE_ENV === "test"
    ? {
        client: "better-sqlite3",
        connection: { filename: ":memory:" },
        useNullAsDefault: true,
      }
    : {
        client: "better-sqlite3",
        connection: { filename: config.dbPath },
        useNullAsDefault: true,
      };

export const db = knexLib(knexConfig as any);
