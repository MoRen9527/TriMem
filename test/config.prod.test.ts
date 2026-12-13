// B6/TriMEM 件①h（CTO 卷 c641ae4a0 §1.4 h）：生产 fail-closed 两案
// （NODE_ENV=test 现役 :memory: 形不动——新增 production 拒缺省两案）
import { validateProductionEnv } from "../src/config";

test("production 缺 DB_PATH → 启动失败（fail-closed）", () => {
  expect(() =>
    validateProductionEnv({ NODE_ENV: "production", JWT_SECRET: "real-secret" }),
  ).toThrow(/DB_PATH/);
  expect(() =>
    validateProductionEnv({
      NODE_ENV: "production",
      DB_PATH: "relative/path.db",
      JWT_SECRET: "real-secret",
    }),
  ).toThrow(/DB_PATH/);
});

test("production 缺省 JWT_SECRET → 启动失败（fail-closed）", () => {
  expect(() =>
    validateProductionEnv({
      NODE_ENV: "production",
      DB_PATH: "/var/lib/tri/trimem/trimem.db",
    }),
  ).toThrow(/JWT_SECRET/);
  expect(() =>
    validateProductionEnv({
      NODE_ENV: "production",
      DB_PATH: "/var/lib/tri/trimem/trimem.db",
      JWT_SECRET: "dev-secret-change-me",
    }),
  ).toThrow(/JWT_SECRET/);
});

test("production 齐备 → 通过（正路径）", () => {
  expect(() =>
    validateProductionEnv({
      NODE_ENV: "production",
      DB_PATH: "/var/lib/tri/trimem/trimem.db",
      JWT_SECRET: "real-production-secret",
    }),
  ).not.toThrow();
});
