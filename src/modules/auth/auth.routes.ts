import { Router, Request, Response } from "express";
import * as service from "./auth.service";
import { registerSchema, loginSchema, forgotPasswordSchema } from "./auth.schema";

const router = Router();

router.post("/register", async (req: Request, res: Response) => {
  try {
    const input = registerSchema.parse(req.body);
    const result = await service.register(input);
    res.status(201).json(result);
  } catch (err: any) {
    if (err.issues) {
      res.status(400).json({ error: { code: "VALIDATION_ERROR", message: err.issues[0]?.message || "参数校验失败" } });
      return;
    }
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({ error: { code: err.code || "INTERNAL_ERROR", message: err.message } });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const input = loginSchema.parse(req.body);
    const result = await service.login(input);
    res.json(result);
  } catch (err: any) {
    if (err.issues) {
      res.status(400).json({ error: { code: "VALIDATION_ERROR", message: err.issues[0]?.message || "参数校验失败" } });
      return;
    }
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({ error: { code: err.code || "INTERNAL_ERROR", message: err.message } });
  }
});

router.post("/forgot-password", async (req: Request, res: Response) => {
  try {
    const input = forgotPasswordSchema.parse(req.body);
    const result = await service.forgotPassword(input.email);
    res.json(result);
  } catch (err: any) {
    if (err.issues) {
      res.status(400).json({ error: { code: "VALIDATION_ERROR", message: err.issues[0]?.message || "参数校验失败" } });
      return;
    }
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "服务器内部错误" } });
  }
});

export default router;
