import {describe,expect,it} from "vitest";
import request from "supertest";
import {app} from "./app.js";
import {canTransitionVigilanceAssessment} from "./routes.js";

describe("MedDevice API foundation",()=>{
  it("exposes liveness",async()=>{const r=await request(app).get("/health/live");expect(r.status).toBe(200);expect(r.body).toEqual({status:"ok"});});
  it("reports disconnected readiness honestly",async()=>{const r=await request(app).get("/health/ready");expect(r.status).toBe(200);expect(r.body).toEqual({status:"not-ready",database:"disconnected"});});
  it("lists only implemented capabilities and no undeclared integrations",async()=>{const r=await request(app).get("/api/v1/platform");expect(r.status).toBe(200);expect(r.body.integrations).toEqual([]);expect(r.body.capabilities).toContain("human-vigilance-assessment");});
  it("returns a stable not-found envelope",async()=>{const r=await request(app).get("/missing");expect(r.status).toBe(404);expect(r.body.error.code).toBe("NOT_FOUND");});
  it("rejects malformed JSON",async()=>{const r=await request(app).post("/anything").set("Content-Type","application/json").send("{");expect(r.status).toBe(400);expect(r.body.error.code).toBe("INVALID_JSON");});
  it("rejects oversized JSON payloads",async()=>{const r=await request(app).post("/anything").set("Content-Type","application/json").send(JSON.stringify({payload:"x".repeat(270000)}));expect(r.status).toBe(413);expect(r.body.error.code).toBe("PAYLOAD_TOO_LARGE");});
});

describe("MedDevice vigilance assessment lifecycle",()=>{
  it("allows only forward assessment transitions",()=>{expect(canTransitionVigilanceAssessment("draft","under_review")).toBe(true);expect(canTransitionVigilanceAssessment("under_review","decision_recorded")).toBe(true);expect(canTransitionVigilanceAssessment("decision_recorded","closed")).toBe(true);expect(canTransitionVigilanceAssessment("draft","closed")).toBe(false);expect(canTransitionVigilanceAssessment("closed","under_review")).toBe(false);});
});

describe("MedDevice protected API access control",()=>{
  it.each([
    ["GET","/api/v1/auth/me"],
    ["GET","/api/v1/devices"],["POST","/api/v1/devices"],["PATCH","/api/v1/devices/000000000000000000000001/status"],
    ["GET","/api/v1/complaints"],["POST","/api/v1/complaints"],["PATCH","/api/v1/complaints/000000000000000000000001/status"],
    ["GET","/api/v1/investigations"],["POST","/api/v1/investigations"],["PATCH","/api/v1/investigations/000000000000000000000001/status"],["POST","/api/v1/investigations/000000000000000000000001/evidence"],
    ["GET","/api/v1/capas"],["POST","/api/v1/capas"],["PATCH","/api/v1/capas/000000000000000000000001/status"],
    ["GET","/api/v1/analytics/overview"],
    ["GET","/api/v1/vigilance-assessments"],["GET","/api/v1/vigilance-assessments/000000000000000000000001"],["POST","/api/v1/vigilance-assessments"],
    ["PATCH","/api/v1/vigilance-assessments/000000000000000000000001/review"],["PATCH","/api/v1/vigilance-assessments/000000000000000000000001/decision"],["PATCH","/api/v1/vigilance-assessments/000000000000000000000001/close"],
    ["GET","/api/v1/audit-events"]
  ])("rejects unauthenticated %s %s",async(method,path)=>{
    const r=await request(app)[method.toLowerCase() as "get"|"post"|"patch"](path).send({});
    expect(r.status).toBe(401);
    expect(r.body.error.code).toBe("UNAUTHENTICATED");
  });
  it("rejects malformed bearer tokens",async()=>{
    const r=await request(app).get("/api/v1/devices").set("Authorization","Bearer not-a-valid-token");
    expect(r.status).toBe(401);
    expect(r.body.error.code).toBe("UNAUTHENTICATED");
  });
  it("validates registration input before database writes",async()=>{
    const r=await request(app).post("/api/v1/auth/register").send({organizationName:"x",name:"x",email:"invalid",password:"short"});
    expect(r.status).toBe(400);
    expect(r.body.error.code).toBe("VALIDATION_ERROR");
  });
});
