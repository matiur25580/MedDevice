import {createHmac,randomBytes,scrypt as scryptCallback,timingSafeEqual} from "node:crypto";
import {promisify} from "node:util";
import type {Request,Response,NextFunction} from "express";
import {env} from "./config.js";
import {User} from "./models.js";

const scrypt=promisify(scryptCallback);
const secret=env.AUTH_SECRET;
const roles=["owner","quality_manager","investigator","viewer"] as const;
export type Role=typeof roles[number];
export interface Principal{userId:string;organizationId:string;role:Role;exp:number}

export async function hashPassword(password:string){
  const salt=randomBytes(16).toString("hex");
  const key=await scrypt(password,salt,64) as Buffer;
  return salt+":"+key.toString("hex");
}

export async function verifyPassword(password:string,stored:string){
  const [salt,hex,...extra]=stored.split(":");
  if(!salt||!hex||extra.length||!/^[a-f0-9]{32}$/.test(salt)||!/^[a-f0-9]{128}$/.test(hex))return false;
  const actual=await scrypt(password,salt,64) as Buffer;
  const expected=Buffer.from(hex,"hex");
  return actual.length===expected.length&&timingSafeEqual(actual,expected);
}

export function issueToken(principal:Omit<Principal,"exp">){
  const payload=Buffer.from(JSON.stringify({...principal,exp:Math.floor(Date.now()/1000)+3600})).toString("base64url");
  const sig=createHmac("sha256",secret).update(payload).digest("base64url");
  return payload+"."+sig;
}

export function readToken(token:string):Principal|null{
  try{
    if(typeof token!=="string"||token.length>4096)return null;
    const parts=token.split(".");
    if(parts.length!==2)return null;
    const [payload,sig]=parts;
    if(!payload||!sig||!/^[A-Za-z0-9_-]+$/.test(payload)||!/^[A-Za-z0-9_-]+$/.test(sig))return null;
    const payloadBytes=Buffer.from(payload,"base64url");
    const actual=Buffer.from(sig,"base64url");
    if(payloadBytes.toString("base64url")!==payload||actual.toString("base64url")!==sig)return null;
    const expected=createHmac("sha256",secret).update(payload).digest();
    if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return null;
    const value=JSON.parse(payloadBytes.toString("utf8")) as Record<string,unknown>;
    if(typeof value.userId!=="string"||!value.userId.trim())return null;
    if(typeof value.organizationId!=="string"||!value.organizationId.trim())return null;
    if(typeof value.role!=="string"||!roles.includes(value.role as Role))return null;
    if(typeof value.exp!=="number"||!Number.isSafeInteger(value.exp)||value.exp<=Math.floor(Date.now()/1000))return null;
    return {userId:value.userId,organizationId:value.organizationId,role:value.role as Role,exp:value.exp};
  }catch{return null;}
}

declare global{namespace Express{interface Request{principal?:Principal}}}
export function requireAuth(req:Request,res:Response,next:NextFunction){
  const value=req.header("authorization")??"";
  const token=value.startsWith("Bearer ")?value.slice(7):"";
  const principal=readToken(token);
  if(!principal)return res.status(401).json({error:{code:"UNAUTHENTICATED",message:"A valid access token is required"}});
  void User.findOne({_id:principal.userId,organizationId:principal.organizationId})
    .select("_id organizationId role")
    .lean()
    .then(user=>{
      if(!user)return res.status(401).json({error:{code:"SESSION_INVALID",message:"Account is no longer available"}});
      if(!roles.includes(user.role as Role))return res.status(403).json({error:{code:"FORBIDDEN",message:"Account role is not authorized"}});
      req.principal={userId:String(user._id),organizationId:String(user.organizationId),role:user.role as Role,exp:principal.exp};
      next();
    })
    .catch(next);
}
export function allowRoles(...allowed:Role[]){
  return(req:Request,res:Response,next:NextFunction)=>{
    if(!req.principal||!allowed.includes(req.principal.role))return res.status(403).json({error:{code:"FORBIDDEN",message:"Your role cannot perform this action"}});
    next();
  };
}
export const organizationId=(req:Request)=>req.principal!.organizationId;
