import env from "@/config/env";
import queue from "./queue";
import { notificationService } from "../modules/notifications/service";
import logger from "@/config/logger";
import transporter from "@/config/mail";

queue.process("notification", async (job) => {
  const { userIds, payload } = job.data;

  logger.debug(`[Worker] Job ${job.id}: Sending to ${userIds.length} users , {userIds: ${userIds}, payload: ${JSON.stringify(payload)}}`);

  const results = await notificationService.sendToUsers(userIds, payload);

  let pushSent = 0;
  for (const result of results.values()) {
    if (result.push?.sent) pushSent++;
    // if (result.email?.sent) emailSent++;
  }
  console.log(`[Worker] Push: ${pushSent} `);
  return { pushSent, total: userIds.length };
});

queue.process("mail", async (job) => {
  const { to, subject, html } = job.data;

  logger.info(`[Mail Worker] Job ${job.id}: Sending email to ${to}`);

  await transporter.sendMail({
    from: `"Joyo" <${env.MAIL_USER}>`,
    to,
    subject,
    html,
  });

  return { sent: true, to };
});

logger.info("✅ Notification worker started");
