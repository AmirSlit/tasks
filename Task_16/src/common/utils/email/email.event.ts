import { EventEmitter } from "node:events";
import MailService from "./email.service";
import { EmailSubjectEnum } from "../../enums/email.enum";

const emailEvent = new EventEmitter();

emailEvent.on(
  "send-otp",
  async ({ email, subject }: { email: string; subject: EmailSubjectEnum }) => {
    try {
      await MailService.sendOTP({ email, subject });
    } catch (error) {
      console.log("Error while sending Email");
      console.log(error);
    }
  },
);

export default emailEvent;
