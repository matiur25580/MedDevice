import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import { app } from "./app.js";
import { User } from "./models.js";

const mongoUri = process.env.MONGODB_URI;

describe("MedDevice current membership authorization integration", () => {
  beforeAll(async () => {
    if (!mongoUri) throw new Error("MONGODB_URI is required for authorization integration tests");
    await mongoose.connect(mongoUri);
  });

  beforeEach(async () => {
    await mongoose.connection.dropDatabase();
    await Promise.all(mongoose.modelNames().map((name) => mongoose.model(name).createIndexes()));
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  async function register(label: string) {
    const response = await request(app).post("/api/v1/auth/register").send({
      organizationName: `MedDevice ${label}`,
      name: `Test ${label}`,
      email: `${label.toLowerCase()}-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`,
      password: "MedDevice-Integration-Password-42!",
    });
    expect(response.status).toBe(201);
    return response.body as {
      accessToken: string;
      user: { id: string; role: string };
      organization: { id: string };
    };
  }

  it("uses the current database role instead of a stale owner role in the access token", async () => {
    const account = await register("RoleDowngrade");
    await User.updateOne({ _id: account.user.id, organizationId: account.organization.id }, { $set: { role: "viewer" } });

    const read = await request(app)
      .get("/api/v1/devices")
      .set("Authorization", `Bearer ${account.accessToken}`);
    expect(read.status).toBe(200);

    const write = await request(app)
      .post("/api/v1/devices")
      .set("Authorization", `Bearer ${account.accessToken}`)
      .send({ deviceCode: "VIEWER-DEVICE-01", manufacturer: "Fixture", model: "Reader" });
    expect(write.status).toBe(403);
    expect(write.body.error.code).toBe("FORBIDDEN");
  });

  it("invalidates an access token immediately after its account is removed", async () => {
    const account = await register("RemovedAccount");
    await User.deleteOne({ _id: account.user.id, organizationId: account.organization.id });

    const response = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${account.accessToken}`);
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("SESSION_INVALID");
  });
});
