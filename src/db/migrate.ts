// B6/TriMEM 件①d（CTO 卷 c641ae4a0 §1.4 d）：生产迁移入口——库路径单一来源。
// 复用 config.dbPath（与应用同一库），迁移目录=编译产物同层 dist/db/migrations。
// 用法：node dist/db/migrate.js [latest|rollback]（package.json migrate:prod 系）。
import knexLib from "knex";
import path from "path";
import { config } from "../config";

const db = knexLib({
  client: "better-sqlite3",
  connection: { filename: config.dbPath },
  useNullAsDefault: true,
  migrations: {
    directory: path.join(__dirname, "migrations"),
    // 只认编译后 .js（tsc declaration:true 会把 .d.ts 同输出到本目录——
    // DEFAULT_LOAD_EXTENSIONS 含 .ts，".d.ts" endsWith 命中被拾即炸；node 22
    // type-stripping 亦会把 .d.ts 的类型 import 当值导入解析。实锚 2026-12-13 首部署。
    loadExtensions: [".js"],
  },
});

const command = process.argv[2] === "rollback" ? "rollback" : "latest";

db.migrate[command]()
  .then((result) => {
    if (command === "latest") {
      const applied = Array.isArray(result) ? result.length : 0;
      console.log(`[TriMem:migrate] latest complete, ${applied} batch(es) applied, db=${config.dbPath}`);
    } else {
      console.log(`[TriMem:migrate] rollback complete, db=${config.dbPath}`);
    }
  })
  .catch((error) => {
    console.error(`[TriMem:migrate] ${command} failed:`, error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => db.destroy());
