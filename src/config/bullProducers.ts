import queue from "@/config/queue";

const sendMailProducer = (payload: {
  to: string;
  subject: string;
  html: string;
}) =>
  queue.add("mail", payload);

export { sendMailProducer };
