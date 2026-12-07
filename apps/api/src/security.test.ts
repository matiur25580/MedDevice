import {createHmac} from "node:crypto";
import {describe,expect,it} from "vitest";
import {env} from "./config.js";
import {issueToken,readToken} from "./security.js";

function signedPayload(value:Record<string,unknown>){
  const payload=Buffer.from(JSON.stringify(value)).toString("base64url");
  const signature=createHmac("sha256",env.AUTH_SECRET).update(payload).digest("base64url");
  return payload+"."+signature;
}

describe("MedDevice access token verification",()=>{
  it("accepts a correctly signed principal with a supported role",()=>{
    const token=issueToken({userId:"user-1",organizationId:"org-1",role:"quality_manager"});
    expect(readToken(token)).toMatchObject({userId:"user-1",organizationId:"org-1",role:"quality_manager"});
  });

  it.each([
    "a.b.c",
    "a=.b",
    ".signature",
    "payload.",
    "a.b.",
    "x".repeat(4097)
  ])("rejects malformed token encoding: %s",token=>{
    expect(readToken(token)).toBeNull();
  });

  it("rejects a correctly signed token with non-canonical base64url encoding",()=>{
    const payload=Buffer.from(JSON.stringify({userId:"u",organizationId:"o",role:"owner",exp:Math.floor(Date.now()/1000)+60})).toString("base64url")+"=";
    const signature=createHmac("sha256",env.AUTH_SECRET).update(payload).digest("base64url");
    expect(readToken(payload+"."+signature)).toBeNull();
  });

  it.each([
    {organizationId:"org-1",role:"owner",exp:Math.floor(Date.now()/1000)+60},
    {userId:"user-1",role:"owner",exp:Math.floor(Date.now()/1000)+60},
    {userId:"user-1",organizationId:"org-1",role:"superuser",exp:Math.floor(Date.now()/1000)+60},
    {userId:"user-1",organizationId:"org-1",role:"owner",exp:"tomorrow"},
    {userId:"user-1",organizationId:"org-1",role:"owner",exp:Math.floor(Date.now()/1000)-1},
    {userId:"user-1",organizationId:"org-1",role:"owner",exp:1.5}
  ])("rejects correctly signed tokens with invalid claims",claims=>{
    expect(readToken(signedPayload(claims))).toBeNull();
  });

  it("rejects a token after any payload or signature tampering",()=>{
    const token=issueToken({userId:"user-1",organizationId:"org-1",role:"owner"});
    const [payload,signature]=token.split(".");
    expect(readToken(payload+"."+signature.slice(1))).toBeNull();
    expect(readToken(Buffer.from(JSON.stringify({userId:"attacker",organizationId:"org-1",role:"owner",exp:Math.floor(Date.now()/1000)+60})).toString("base64url")+"."+signature)).toBeNull();
  });
});
