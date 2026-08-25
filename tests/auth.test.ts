import knex from "knex";
import request from "supertest";
import app from "../src/index";

let db: knex.Knex;

beforeAll(async () => {
  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = "test-secret";

  // 动态导入 db 模块（在 NODE_ENV=test 之后）
  const { db: dbInstance } = require("../src/db/knex");
  db = dbInstance;

  // 运行 migration
  await db.migrate.latest({
    directory: "./src/db/migrations",
    extension: "ts",
  });
});

afterAll(async () => {
  await db.destroy();
});

beforeEach(async () => {
  // 清空数据
  await db("wallet_bindings").del();
  await db("users").del();
});

describe("Auth Module", () => {
  describe("POST /api/auth/register", () => {
    it("should register a new user and return token", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ username: "alice", email: "alice@test.com", password: "password123" });

      expect(res.status).toBe(201);
      expect(res.body.user).toBeDefined();
      expect(res.body.user.username).toBe("alice");
      expect(res.body.user.email).toBe("alice@test.com");
      expect(res.body.user.identity_level).toBe("user");
      expect(res.body.user.password_hash).toBeUndefined();
      expect(res.body.token).toBeDefined();
    });

    it("should reject duplicate username", async () => {
      await request(app)
        .post("/api/auth/register")
        .send({ username: "alice", email: "a@test.com", password: "password123" });

      const res = await request(app)
        .post("/api/auth/register")
        .send({ username: "alice", email: "b@test.com", password: "password123" });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe("USERNAME_TAKEN");
    });

    it("should reject duplicate email", async () => {
      await request(app)
        .post("/api/auth/register")
        .send({ username: "alice", email: "same@test.com", password: "password123" });

      const res = await request(app)
        .post("/api/auth/register")
        .send({ username: "bob", email: "same@test.com", password: "password123" });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe("EMAIL_TAKEN");
    });

    it("should reject short password", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ username: "alice", email: "a@test.com", password: "123" });

      expect(res.status).toBe(400);
    });

    it("should reject invalid username format", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ username: "al ice", email: "a@test.com", password: "password123" });

      expect(res.status).toBe(400);
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await request(app)
        .post("/api/auth/register")
        .send({ username: "alice", email: "alice@test.com", password: "password123" });
    });

    it("should login with correct credentials", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "alice@test.com", password: "password123" });

      expect(res.status).toBe(200);
      expect(res.body.user.username).toBe("alice");
      expect(res.body.token).toBeDefined();
    });

    it("should reject wrong password", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "alice@test.com", password: "wrongpass" });

      expect(res.status).toBe(401);
    });

    it("should reject non-existent email", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "nobody@test.com", password: "password123" });

      expect(res.status).toBe(401);
    });
  });

  describe("POST /api/auth/forgot-password", () => {
    it("should return success message for any email", async () => {
      const res = await request(app)
        .post("/api/auth/forgot-password")
        .send({ email: "nobody@test.com" });

      expect(res.status).toBe(200);
      expect(res.body.message).toContain("重置指引");
    });
  });
});
