import knex from "knex";
import request from "supertest";
import app from "../src/index";

let db: knex.Knex;
let token: string;

beforeAll(async () => {
  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = "test-secret";

  const { db: dbInstance } = require("../src/db/knex");
  db = dbInstance;

  await db.migrate.latest({
    directory: "./src/db/migrations",
    extension: "ts",
  });
});

afterAll(async () => {
  await db.destroy();
});

beforeEach(async () => {
  await db("wallet_bindings").del();
  await db("users").del();

  // 注册用户获取 token
  const res = await request(app)
    .post("/api/auth/register")
    .send({ username: "alice", email: "alice@test.com", password: "password123" });
  token = res.body.token;
});

describe("Wallet Module", () => {
  describe("POST /api/wallet/bind", () => {
    it("should bind an Ethereum wallet", async () => {
      const res = await request(app)
        .post("/api/wallet/bind")
        .set("Authorization", `Bearer ${token}`)
        .send({ chain_type: "ethereum", wallet_address: "0x1234567890abcdef1234567890abcdef12345678" });

      expect(res.status).toBe(201);
      expect(res.body.chain_type).toBe("ethereum");
      expect(res.body.wallet_address).toBe("0x1234567890abcdef1234567890abcdef12345678");
      expect(res.body.verified).toBe(false);
    });

    it("should bind a Solana wallet", async () => {
      const res = await request(app)
        .post("/api/wallet/bind")
        .set("Authorization", `Bearer ${token}`)
        .send({ chain_type: "solana", wallet_address: "7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV" });

      expect(res.status).toBe(201);
      expect(res.body.chain_type).toBe("solana");
    });

    it("should reject without auth token", async () => {
      const res = await request(app)
        .post("/api/wallet/bind")
        .send({ chain_type: "ethereum", wallet_address: "0x1234567890abcdef1234567890abcdef12345678" });

      expect(res.status).toBe(401);
    });

    it("should reject duplicate binding", async () => {
      await request(app)
        .post("/api/wallet/bind")
        .set("Authorization", `Bearer ${token}`)
        .send({ chain_type: "ethereum", wallet_address: "0x1234567890abcdef1234567890abcdef12345678" });

      const res = await request(app)
        .post("/api/wallet/bind")
        .set("Authorization", `Bearer ${token}`)
        .send({ chain_type: "ethereum", wallet_address: "0x1234567890abcdef1234567890abcdef12345678" });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe("WALLET_ALREADY_BOUND");
    });

    it("should reject invalid Ethereum address", async () => {
      const res = await request(app)
        .post("/api/wallet/bind")
        .set("Authorization", `Bearer ${token}`)
        .send({ chain_type: "ethereum", wallet_address: "not-an-address" });

      expect(res.status).toBe(400);
    });

    it("should reject invalid Solana address", async () => {
      const res = await request(app)
        .post("/api/wallet/bind")
        .set("Authorization", `Bearer ${token}`)
        .send({ chain_type: "solana", wallet_address: "!!invalid!!" });

      expect(res.status).toBe(400);
    });
  });
});
