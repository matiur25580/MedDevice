import pino from "pino";
export const logger=pino({level:process.env.LOG_LEVEL??"info",redact:{paths:["req.headers.authorization","password","passwordHash","patient","patientName","serialNumber","contactDetails","*.patientName","*.contactDetails"],censor:"[REDACTED]"}});
