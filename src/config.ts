import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(__dirname, "..", ".env") });

/**
 * B6/TriMEM 件①f（CTO 卷 c641ae4a0 §1.4 f）：生产环境拒绝缺省值（fail-closed）。
 * - DB_PATH 未设或非绝对路径 → 启动失败
 * - JWT_SECRET 未设或等于开发缺省 → 启动失败
 * 纯函数形（可测）：测试直传 env 对象，不触模块级状态。
 */
export function validateProductionEnv(env: NodeJS.ProcessEnv = process.env): void {
  const dbPath = env.DB_PATH;
  if (!dbPath || !path.isAbsolute(dbPath)) {
    throw new Error(
      "[TriMem] production: DB_PATH must be set to an absolute path (refusing default-relative path)",
    );
  }
  const secret = env.JWT_SECRET;
  if (!secret || secret === "dev-secret-change-me") {
    throw new Error(
      "[TriMem] production: JWT_SECRET must be set and must not equal the development default",
    );
  }
}

if (process.env.NODE_ENV === "production") {
  validateProductionEnv();
}

export const config = {
  port: parseInt(process.env.PORT || "3000", 10),
  /** B6/TriMEM 件①g：监听只绑回环（CTO 卷 §1.4 g·A 卷 P8/P12 同源修）。 */
  host: process.env.HOST || "127.0.0.1",
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-me",
  jwtExpiresIn: 86400, // 24 hours in seconds
  dbPath: process.env.DB_PATH || path.join(__dirname, "..", "data", "trimem.db"),
  bcryptRounds: 12,
};
