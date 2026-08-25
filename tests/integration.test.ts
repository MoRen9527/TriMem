import knex from "knex";
import request from "supertest";
import app from "../src/index";

let db: knex.Knex;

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
});

describe("Integration: Register → Login → Bind Wallet", () => {
  it("should complete full smoke test flow", async () => {
    // Step 1: Register
    const registerRes = await request(app)
      .post("/api/auth/register")
      .send({ username: "smokeuser", email: "smoke@test.com", password: "smoketest1" });

    expect(registerRes.status).toBe(201);
    expect(registerRes.body.token).toBeDefined();
    const token1 = registerRes.body.token;

    // Step 2: Login
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "smoke@test.com", password: "smoketest1" });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeDefined();
    const token2 = loginRes.body.token;

    // Step 3: Bind wallet
    const walletRes = await request(app)
      .post("/api/wallet/bind")
      .set("Authorization", `Bearer ${token2}`)
      .send({ chain_type: "ethereum", wallet_address: "0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef" });

    expect(walletRes.status).toBe(201);
    expect(walletRes.body.wallet_address).toBe("0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef");

    // Step 4: Verify can't re-register same username
    const dupRes = await request(app)
      .post("/api/auth/register")
      .send({ username: "smokeuser", email: "other@test.com", password: "test12345" });

    expect(dupRes.status).toBe(409);
  });
});
