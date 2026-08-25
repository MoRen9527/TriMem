import { z } from "zod";

export const registerSchema = z.object({
  username: z
    .string()
    .min(3, "用户名至少 3 个字符")
    .max(64, "用户名最多 64 个字符")
    .regex(/^[a-zA-Z0-9_]+$/, "用户名只能包含字母、数字和下划线"),
  email: z.string().email("邮箱格式无效").max(255),
  password: z.string().min(8, "密码至少 8 个字符").max(128, "密码最多 128 个字符"),
});

export const loginSchema = z.object({
  email: z.string().email("邮箱格式无效"),
  password: z.string().min(1, "请输入密码"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("邮箱格式无效"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
