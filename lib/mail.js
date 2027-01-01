import { Resend } from "resend";
import { getStatusEmailTemplate } from "@/utils/emailTemplate";

export async function sendHostEmail(host, subject, message) {
  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: "Havenlay <hello@shafayproperties.com>",
      replyTo: "hello@shafayproperties.com",
      to: [host.email],
      subject,
      html: getStatusEmailTemplate({
        name: host.fullName,
        title: subject,
        message,
        vendorCode: host.vendorCode,
        link: "https://vendor.shafayproperties.com",
      }),
    });
    if (error) console.error("HOST EMAIL ERROR:", error);
  } catch (error) {
    console.error("HOST EMAIL ERROR:", error);
  }
}
