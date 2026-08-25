import { Router, Response } from "express";
import { authMiddleware, AuthRequest } from "../../middleware/auth";
import * as service from "./wallet.service";
import { bindWalletSchema } from "./wallet.schema";

const router = Router();

router.post("/bind", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const input = bindWalletSchema.parse(req.body);
    const result = await service.bindWallet(req.userId!, input);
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

export default router;
