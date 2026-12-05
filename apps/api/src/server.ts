import mongoose from "mongoose";
import {app} from "./app.js";
import {env} from "./config.js";
import {logger} from "./logger.js";
await mongoose.connect(env.MONGODB_URI);
const server=app.listen(env.PORT,()=>logger.info({port:env.PORT},"MedDevice API listening"));
const shutdown=async(signal:string)=>{logger.info({signal},"shutdown requested");server.close(async()=>{await mongoose.disconnect();process.exit(0);});};
process.on("SIGTERM",()=>void shutdown("SIGTERM"));
process.on("SIGINT",()=>void shutdown("SIGINT"));
