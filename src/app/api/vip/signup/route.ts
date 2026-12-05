import { NextRequest, NextResponse } from "next/server";
import {
  createUniqueReferralCode,
  getVipAccount,
  getVipAccountByReferralCode,
  hashPassword,
  isVipConfigured,
  normalizeEmail,
  saveVipAccount,
  type VipAccount,
} from "@/lib/vip";
import {
  AsaasError,
  createAsaasCustomer,
  createAsaasSubscription,
  getFirstPaymentId,
  getPixQrCode,
  isAsaasConfigured,
} from "@/lib/asaas";

const VIP_MONTHLY_VALUE = 9.9;

export async function POST(req: NextRequest) {
  if (!isVipConfigured()) {
    return NextResponse.json(
      { error: "Cadastro VIP indisponível no momento (banco de dados não configurado)." },
      { status: 500 }
    );
  }
  if (!isAsaasConfigured()) {
    return NextResponse.json(
      {
        error:
          "Pagamento indisponível: ASAAS_API_KEY não configurada no servidor. Adicione essa variável de ambiente na Vercel.",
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

  try {
    const customer = await createAsaasCustomer({ name, cpfCnpj, email, mobilePhone: phone });
    const subscription = await createAsaasSubscription({
      customerId: customer.id,
      value: VIP_MONTHLY_VALUE,
    });

    const paymentId = await getFirstPaymentId(subscription.id);
    const pix = paymentId ? await getPixQrCode(paymentId) : null;

    const account: VipAccount = {
      email,
      name,
      phone,
      cpfCnpj,
      passwordHash: hashPassword(password),
      asaasCustomerId: customer.id,
      asaasSubscriptionId: subscription.id,
      status: "pendente",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      referralCode: await createUniqueReferralCode(),
      referredBy,
    };
    await saveVipAccount(account);

    return NextResponse.json({
      ok: true,
      pix: pix
        ? { qrCodeImage: pix.encodedImage, copiaECola: pix.payload, expirationDate: pix.expirationDate }
        : null,
    });
  } catch (err) {
    const message = err instanceof AsaasError ? err.message : "Não foi possível criar a assinatura.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
