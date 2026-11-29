// queue.ts
import Bull from "bull";
import env from "./env";

const queueInstance = new Bull("queue", {
  redis: {
    host: env.REDIS_HOST,
    port: Number(env.REDIS_PORT),
    password: env.REDIS_PASSWORD,
    username: env.REDIS_USER,
    tls: env.REDIS_TLS === "true" ? {} : undefined,
  }
  // defaultJobOptions: {
  //   removeOnComplete: true,
  //   removeOnFail: true,
  //   attempts: 3,
  //   backoff: {
  //     type: "exponential",
  //     delay: 2000,
  //   },
  // },
},
);
queueInstance.on("completed", (job) => console.log(`✅ Job ${job.id} completed`));
queueInstance.on("error", (error) => console.error("❌ Queue error:", error));
queueInstance.on("failed", (job, err) => console.error(`❌ Job ${job.id} failed:`, err.message));
queueInstance.on("ready", () => console.log("✅ Queue is ready"));

export default queueInstance;
