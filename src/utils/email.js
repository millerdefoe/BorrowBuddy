import emailjs from "emailjs-com";

const serviceID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

export async function sendEmail(templateId, data) {
  try {
    const res = await emailjs.send(serviceID, templateId, data, publicKey);
    console.log("Email sent:", res.status, res.text);
  } catch (err) {
    console.error("Email send failed:", err);
  }
}
