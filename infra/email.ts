import nodemailer, { type SendMailOptions } from "nodemailer";

import { ServiceError } from "./errors.ts";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SMTP_HOST,
  port: Number(process.env.EMAIL_SMTP_PORT),
  auth: {
    user: process.env.EMAIL_SMTP_USER,
    pass: process.env.EMAIL_SMTP_PASSWORD,
  },
  secure: process.env.NODE_ENV === "production",
});

async function send(mailOptions: SendMailOptions) {
  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    throw new ServiceError({
      message: "Não foi possível enviar o e-mail.",
      action: "Verifique se o serviço de e-mail está disponível.",
      cause: error,
    });
  }
}

// Conecta e entra no servidor de e-mail, sem enviar nada.
async function checkConnection() {
  await transporter.verify();
}

const email = {
  send,
  checkConnection,
};

export default email;
