import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import { app } from "./app.js";

const mongoUri = process.env.MONGODB_URI;
const integration = mongoUri ? describe : describe.skip;

integration("MedDevice current-user authorization", () => {
  beforeAll(async () => {
    await mongoose.connect(mongoUri!);
  }, 30_000);

  beforeEach(async () => {
    await mongoose.connection.dropDatabase();
    await Promise.all(mongoose.modelNames().map((name) => mongoose.model(name).createIndexes()));
  }, 30_000);

  afterAll(async () => {
    await mongoose.disconnect();
  }, 30_000);

  async function register() {
    const response = await request(app).post("/api/v1/auth/register").send({
      organizationName: "MedDevice Integration",
      name: "Integration Owner",
      email: `meddevice-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`,
      password: "MedDevice-Integration-Password-42!",
    });
    expect(response.status).toBe(201);
    return response.body as { accessToken: string; user: { id: string; role: string } };
  }

  it("enforces role demotions immediately for already issued tokens", async () => {
    const session = await register();
    await mongoose.model("User").updateOne(
      { _id: new mongoose.Types.ObjectId(session.user.id) },
      { $set: { role: "viewer" } },
    );

    const write = await request(app)
      .post("/api/v1/devices")
      .set("Authorization", `Bearer ${session.accessToken}`)
      .send({ deviceCode: "ROLE-01", manufacturer: "Test", model: "Role regression" });

    expect(write.status).toBe(403);
    expect(write.body.error.code).toBe("FORBIDDEN");
  }, 30_000);

  it("revokes protected API access immediately after user deletion", async () => {
    const session = await register();
    await mongoose.model("User").deleteOne({ _id: new mongoose.Types.ObjectId(session.user.id) });

    const response = await request(app)
      .get("/api/v1/devices")
      .set("Authorization", `Bearer ${session.accessToken}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("SESSION_INVALID");
  }, 30_000);
});
