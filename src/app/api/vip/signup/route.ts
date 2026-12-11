import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  CHRISTMAS_PROMO_PRICE,
  createUniqueReferralCode,
  getVipAccount,
  getVipAccountByReferralCode,
  hashPassword,
  isChristmasPromoActive,
  isVipConfigured,
  normalizeEmail,
  saveVipAccount,
  type VipAccount,
} from "@/lib/vip";
import { createVipPixCharge, isMercadoPagoConfigured, MercadoPagoError } from "@/lib/mercadopago";
import { checkRateLimit, getClientIp } from "@/lib/login-rate-limit";

function tomorrowISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}


export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!(await checkRateLimit(`vip-signup:${ip}`, 5, 60 * 60))) {
    return NextResponse.json(
      { error: "Muitas tentativas. Aguarde um pouco e tente de novo." },
      { status: 429 }
    );
  }

  if (!isVipConfigured()) {
    return NextResponse.json(
      { error: "Cadastro VIP indisponível no momento (banco de dados não configurado)." },
      { status: 500 }
    );
  }
  if (!isMercadoPagoConfigured()) {
    return NextResponse.json(
      {
        error:
          "Pagamento indisponível: MERCADOPAGO_ACCESS_TOKEN não configurada no servidor. Adicione essa variável de ambiente na Vercel.",
      },
      { status: 500 }
    );
  }

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const emailRaw = typeof body?.email === "string" ? body.email.trim() : "";
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
  const cpfCnpj = typeof body?.cpfCnpj === "string" ? body.cpfCnpj.replace(/\D/g, "") : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const referralCodeInput = typeof body?.referralCode === "string" ? body.referralCode.trim() : "";

  if (!name || !emailRaw || !phone || !password) {
    return NextResponse.json({ error: "Preencha todos os campos." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)) {
    return NextResponse.json({ error: "E-mail inválido." }, { status: 400 });
  }
  if (cpfCnpj.length !== 11 && cpfCnpj.length !== 14) {
    return NextResponse.json({ error: "CPF/CNPJ inválido." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "A senha precisa ter pelo menos 6 caracteres." }, { status: 400 });
  }

  const email = normalizeEmail(emailRaw);
  const existing = await getVipAccount(email);
  if (existing) {
    return NextResponse.json({ error: "Já existe uma conta VIP com esse e-mail." }, { status: 409 });
  }

  // Quem indicou essa pessoa, se um código de indicação válido veio junto
  // (não deixa ninguém indicar a si mesmo).
  let referredBy: string | undefined;
  if (referralCodeInput) {
    const referrer = await getVipAccountByReferralCode(referralCodeInput);
    if (referrer && referrer.email !== email) {
      referredBy = referrer.email;
    }
  }

  const mpSubscriptionId = randomBytes(8).toString("hex");
  const promoActive = isChristmasPromoActive();

  try {
    const pix = await createVipPixCharge({
      mpSubscriptionId,
      payerEmail: email,
      payerCpfCnpj: cpfCnpj,
      amount: promoActive ? CHRISTMAS_PROMO_PRICE : undefined,
    });

    const account: VipAccount = {
      email,
      name,
      phone,
      cpfCnpj,
      passwordHash: hashPassword(password),
      mpSubscriptionId,
      lastPaymentId: pix.paymentId,
      nextDueDate: tomorrowISO(),
      status: "pendente",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      referralCode: await createUniqueReferralCode(),
      referredBy,
      firstCyclePromoPrice: promoActive ? CHRISTMAS_PROMO_PRICE : undefined,
    };
    await saveVipAccount(account);

    return NextResponse.json({
      ok: true,
      pix: {
        qrCodeImage: pix.qrCodeBase64,
        copiaECola: pix.copiaECola,
        expirationDate: pix.expirationDate,
      },
    });
  } catch (err) {
    const message =
      err instanceof MercadoPagoError ? err.message : "Não foi possível criar a assinatura.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
