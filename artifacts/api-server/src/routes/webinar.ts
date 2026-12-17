import { Router, type IRouter } from "express";
import { RegisterWebinarBody, RegisterWebinarResponse } from "@workspace/api-zod";
import { db, webinarRegistrations } from "@workspace/db";
import { sendRegistrationToKinbox } from "../lib/kinbox";
import { normalizeRegistrationPhone } from "../lib/registration-phone";

const router: IRouter = Router();
const attempts = new Map<string, { count: number; until: number }>();

router.post("/webinar/registrations", async (req, res): Promise<void> => {
  const now = Date.now();
  for (const [key, value] of attempts) {
    if (value.until <= now) attempts.delete(key);
  }
  const key = req.ip ?? "unknown";
  const attempt = attempts.get(key) ?? { count: 0, until: now + 15 * 60 * 1000 };
  attempt.count += 1;
  attempts.set(key, attempt);
  if (attempt.count > 20) {
    res.status(429).json({ error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." });
    return;
  }

  const parsed = RegisterWebinarBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Confira seu nome, profissão, país, WhatsApp e e-mail." });
    return;
  }
  const data = parsed.data;
  const name = data.name.trim();
  const email = data.email.trim().toLowerCase();
  const country = data.country;
  const whatsapp = normalizeRegistrationPhone(data.whatsapp, country);
  const profession = data.profession.trim();
  if (name.length < 2 || profession.length < 2 || !whatsapp || !data.consent) {
    res.status(400).json({ error: "Informe dados válidos e autorize o contato sobre o webinar." });
    return;
  }

  try {
    await db.insert(webinarRegistrations).values({
      name, email, whatsapp, country, profession, consent: true,
    }).onConflictDoUpdate({ target: webinarRegistrations.email, set: { profession, country, whatsapp } });
    try {
      await sendRegistrationToKinbox({ name, whatsapp, country, email, profession });
    } catch {
      // Never log the webhook URL, its response body, or the contact's personal data.
      req.log.error("Inscrição salva, mas o envio para Kinbox falhou");
      res.status(201).json(RegisterWebinarResponse.parse({
        success: false,
        message: "Seus dados foram salvos, mas não foi possível concluir o envio da inscrição. Aguarde alguns instantes e tente novamente.",
      }));
      return;
    }
    res.status(201).json(RegisterWebinarResponse.parse({
      success: true,
      message: "Inscrição registrada! Nos vemos no dia 24 de novembro, às 19h30 (horário de São Paulo).",
    }));
  } catch {
    req.log.error("Falha ao registrar inscrição no webinar");
    res.status(500).json({ error: "Não foi possível salvar sua inscrição. Tente novamente." });
  }
});

export default router;
