// Security tests for the API's login checks. They need no database.
// Run with: npm run test:api
import { test } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import request from "supertest";

process.env.JWT_SECRET = "test-secret";
const { createApp } = await import("../server/app.js");
const app = createApp();

const customerId = "665000000000000000000001";
const otherUserId = "665000000000000000000002";
const sign = (payload, secret = "test-secret") => jwt.sign(payload, secret, { expiresIn: "1h" });
const customerToken = sign({ userId: customerId, userType: "customer" });
const adminToken = sign({ userId: otherUserId, userType: "admin" });

test("admin routes reject requests with no token", async () => {
  await request(app).get("/users").expect(401);
});

test("a token signed with the wrong secret is rejected, even if it claims to be admin", async () => {
  const forged = sign({ userId: otherUserId, userType: "admin" }, "attacker-secret");
  await request(app).get("/users").set("Authorization", `Bearer ${forged}`).expect(401);
});

test("an unsigned token is rejected", async () => {
  const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify({ userId: otherUserId, userType: "admin" })).toString("base64url");
  await request(app).get("/users").set("Authorization", `Bearer ${header}.${body}.`).expect(401);
});

test("an expired token is rejected", async () => {
  const expired = jwt.sign({ userId: customerId, userType: "customer", exp: Math.floor(Date.now() / 1000) - 60 }, "test-secret");
  await request(app).post("/add-order").set("Authorization", `Bearer ${expired}`).send({}).expect(401);
});

test("customers cannot use admin routes", async () => {
  const auth = { Authorization: `Bearer ${customerToken}` };
  await request(app).get("/users").set(auth).expect(403);
  await request(app).get("/orders").set(auth).expect(403);
  await request(app).post("/add-product").set(auth).send({}).expect(403);
  await request(app).get("/sales-report/weekly").set(auth).expect(403);
});

test("customers cannot read another user's orders", async () => {
  await request(app)
    .get(`/orders/${otherUserId}`)
    .set("Authorization", `Bearer ${customerToken}`)
    .expect(403);
});

test("placing an order requires a login", async () => {
  await request(app).post("/add-order").send({ products: [] }).expect(401);
});

test("an empty order is rejected", async () => {
  await request(app)
    .post("/add-order")
    .set("Authorization", `Bearer ${customerToken}`)
    .send({ products: [] })
    .expect(400);
});

test("invalid quantities are rejected", async () => {
  await request(app)
    .post("/add-order")
    .set("Authorization", `Bearer ${customerToken}`)
    .send({ products: [{ product: otherUserId, quantity: -3 }] })
    .expect(400);
});

test("sales report rejects an unknown period", async () => {
  await request(app)
    .get("/sales-report/daily")
    .set("Authorization", `Bearer ${adminToken}`)
    .expect(400);
});

test("the old public user list is gone", async () => {
  await request(app).get("/signup").expect(404);
});
