import express from "express";
import cors from "cors";
import { config } from "./config";
import { errorHandler } from "./middleware/error-handler";
import authRoutes from "./modules/auth/auth.routes";
import walletRoutes from "./modules/wallet/wallet.routes";

const app = express();

// 中间件
app.use(cors());
app.use(express.json());

// 路由
app.use("/api/auth", authRoutes);
app.use("/api/wallet", walletRoutes);

// 健康检查
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", module: "TriMem", version: "0.1.0" });
});

// 错误处理
app.use(errorHandler);

// 仅在非测试环境启动监听
if (process.env.NODE_ENV !== "test") {
  // 件①g（CTO 卷 §1.4 g）：只绑回环（HOST 缺省 127.0.0.1）
  app.listen(config.port, config.host, () => {
    console.log(`[TriMem] Server running on http://${config.host}:${config.port}`);
  });
}

export default app;
