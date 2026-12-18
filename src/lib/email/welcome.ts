// Email de bienvenida a la lista de espera, enviado con la API de Resend.
// Si faltan RESEND_API_KEY o RESEND_FROM, no se envía nada (el alta se guarda igual).

type Camino = "primera" | "siguiente";

const TEXTOS: Record<Camino, { asunto: string; titular: string; cuerpo: string }> = {
  primera: {
    asunto: "Estás dentro: tu primera carrera híbrida empieza aquí",
    titular: "Tu primera carrera empieza aquí.",
    cuerpo:
      "Ya estás en la lista de Gen Hybrid. El domingo 20 te escribimos con tu acceso y con una recompensa por ser de los primeros. " +
      "Harás el test de Origen, descubrirás tu gen dominante y empezarás La Forja para llegar a tu primera carrera híbrida sin ir a ciegas.",
  },
  siguiente: {
    asunto: "Estás dentro: a por tu siguiente carrera híbrida",
    titular: "A por tu siguiente carrera.",
    cuerpo:
      "Ya estás en la lista de Gen Hybrid. El domingo 20 te escribimos con tu acceso y con una recompensa por ser de los primeros. " +
      "Harás el test de Origen, verás qué gen tienes más apagado y La Forja te ayudará a encenderlo antes de tu próxima batalla.",
  },
};

function html(camino: Camino): string {
  const t = TEXTOS[camino];
  return `<!DOCTYPE html>
<html lang="es">
<body style="margin:0;padding:0;background:#0A0A0A;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0A0A0A;">
    <tr><td align="center" style="padding:40px 20px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;font-family:Helvetica,Arial,sans-serif;color:#F5F5F2;">
        <tr><td style="font-size:14px;letter-spacing:3px;color:#C8F03C;font-weight:700;padding-bottom:28px;">GEN HYBRID</td></tr>
        <tr><td style="font-family:Georgia,'Times New Roman',serif;font-size:32px;line-height:1.15;padding-bottom:20px;">${t.titular}</td></tr>
        <tr><td style="font-size:17px;line-height:1.55;padding-bottom:28px;">${t.cuerpo}</td></tr>
        <tr><td style="font-size:17px;line-height:1.55;padding-bottom:36px;">Naciste de un elemento. <span style="color:#C8F03C;font-weight:700;">Fórjate híbrido.</span></td></tr>
        <tr><td style="font-size:13px;line-height:1.5;color:#8A8A85;">
          Te escribimos porque te apuntaste a la lista de espera de Gen Hybrid.
          Si no fuiste tú o no quieres más emails, responde a este correo con la palabra «baja».
          <br>Instagram: <a href="https://instagram.com/genhybrid.official" style="color:#C8F03C;">@genhybrid.official</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function text(camino: Camino): string {
  const t = TEXTOS[camino];
  return `${t.titular}\n\n${t.cuerpo}\n\nNaciste de un elemento. Fórjate híbrido.\n\n` +
    "Te escribimos porque te apuntaste a la lista de espera de Gen Hybrid. " +
    "Si no fuiste tú o no quieres más emails, responde con la palabra «baja».\n" +
    "Instagram: @genhybrid.official";
}

export async function sendWelcomeEmail(email: string, camino: Camino): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM; // p. ej. "Gen Hybrid <hola@tudominio.com>"
  if (!apiKey || !from) {
    console.warn("welcome email skipped: RESEND_API_KEY o RESEND_FROM sin configurar");
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      // Evita dos emails si el mismo alta se procesa dos veces.
      "Idempotency-Key": `waitlist-welcome/${email}`,
    },
    body: JSON.stringify({
      from,
      to: [email],
      reply_to: process.env.RESEND_REPLY_TO || "genhybrid.official@gmail.com",
      subject: TEXTOS[camino].asunto,
      html: html(camino),
      text: text(camino),
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    console.error("welcome email failed", res.status, await res.text().catch(() => ""));
  }
}
