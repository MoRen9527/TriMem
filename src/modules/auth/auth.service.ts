import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../../db/knex";
import { config } from "../../config";
import { User, UserResponse } from "../../types";
import { RegisterInput, LoginInput } from "./auth.schema";

function toResponse(user: User): UserResponse {
  const { password_hash, ...rest } = user;
  return rest;
}

function generateToken(userId: number): string {
  return jwt.sign({ sub: userId }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

export async function register(input: RegisterInput): Promise<{ user: UserResponse; token: string }> {
  const existing = await db("users")
    .where({ username: input.username })
    .orWhere({ email: input.email })
    .first();

  if (existing) {
    if (existing.username === input.username) {
      throw Object.assign(new Error("用户名已被注册"), { statusCode: 409, code: "USERNAME_TAKEN" });
    }
    throw Object.assign(new Error("邮箱已被注册"), { statusCode: 409, code: "EMAIL_TAKEN" });
  }

  const password_hash = await bcrypt.hash(input.password, config.bcryptRounds);

  const [id] = await db("users").insert({
    username: input.username,
    email: input.email,
    password_hash,
  });

  const user = await db("users").where({ id }).first();
  const token = generateToken(id);

  return { user: toResponse(user), token };
}

export async function login(input: LoginInput): Promise<{ user: UserResponse; token: string }> {
  const user = await db("users").where({ email: input.email }).first();

  if (!user) {
    throw Object.assign(new Error("邮箱或密码错误"), { statusCode: 401, code: "INVALID_CREDENTIALS" });
  }

  const valid = await bcrypt.compare(input.password, user.password_hash);
  if (!valid) {
    throw Object.assign(new Error("邮箱或密码错误"), { statusCode: 401, code: "INVALID_CREDENTIALS" });
  }

  const token = generateToken(user.id);

  return { user: toResponse(user), token };
}

export async function forgotPassword(email: string): Promise<{ message: string }> {
  // Phase 1: 不实际发送邮件，仅防用户枚举
  const user = await db("users").where({ email }).first();
  // 无论用户是否存在，返回相同提示
  void user;
  return { message: "如果该邮箱已注册，重置指引已发送。" };
}
