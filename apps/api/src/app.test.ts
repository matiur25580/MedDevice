import {describe,expect,it} from "vitest";
import request from "supertest";
import {app} from "./app.js";
describe("MedDevice API foundation",()=>{
 it("exposes liveness without a database dependency",async()=>{const r=await request(app).get("/health/live");expect(r.status).toBe(200);expect(r.body).toEqual({status:"ok"});});
 it("reports database readiness honestly",async()=>{const r=await request(app).get("/health/ready");expect(r.status).toBe(200);expect(r.body.status).toBe("not-ready");});
 it("lists only implemented capabilities",async()=>{const r=await request(app).get("/api/v1/platform");expect(r.body.capabilities).toContain("service-health");expect(r.body.integrations).toEqual([]);});
 it("returns a stable not-found envelope",async()=>{const r=await request(app).get("/missing");expect(r.status).toBe(404);expect(r.body.error.code).toBe("NOT_FOUND");});
 it("rejects malformed JSON",async()=>{const r=await request(app).post("/anything").set("Content-Type","application/json").send("{");expect(r.status).toBe(400);expect(r.body.error.code).toBe("INVALID_JSON");});
});
