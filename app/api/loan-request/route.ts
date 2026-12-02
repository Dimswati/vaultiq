import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

interface LoanRequest {
  username: string;
  amount: string;
  email: string;
  phone: string;
}

export async function POST(request: NextRequest) {
  try {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
      console.error("Telegram bot environment variables are missing.");

      return NextResponse.json(
        { message: "Support service is temporarily unavailable." },
        { status: 503 },
      );
    }

    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      !("username" in body) ||
      !("amount" in body) ||
      !("email" in body) ||
      !("phone" in body)
    ) {
      return NextResponse.json(
        { message: "Invalid enquiry information." },
        { status: 400 },
      );
    }

    const { username, amount, email, phone } = body as LoanRequest;

    const cleanUsername = username.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const loanAmount = Number(amount);

    if (
      !cleanUsername ||
      cleanUsername.length < 2 ||
      cleanUsername.length > 50 ||
      !cleanEmail ||
      cleanEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
      !cleanPhone ||
      cleanPhone.length > 30 ||
      !/^[+()\d\s.-]+$/.test(cleanPhone) ||
      !Number.isFinite(loanAmount) ||
      loanAmount <= 0 ||
      loanAmount > 1_000_000_000
    ) {
      return NextResponse.json(
        { message: "Please check your information and try again." },
        { status: 400 },
      );
    }

    const message = [
      "NEW VAULTIQ LOAN ENQUIRY",
      "",
      `Username: ${cleanUsername}`,
      `Requested amount: ${loanAmount.toLocaleString("en-US")} USDT`,
      `Email: ${cleanEmail}`,
      `Phone: ${cleanPhone}`,
      "",
      `Submitted: ${new Date().toISOString()}`,
    ].join("\n");

    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
        }),
        signal: AbortSignal.timeout(10_000),
      },
    );

    const telegramResult: { ok?: boolean } = await telegramResponse.json();

    if (!telegramResponse.ok || !telegramResult.ok) {
      console.error("Telegram delivery failed.");

      return NextResponse.json(
        { message: "Unable to deliver your enquiry. Please try again." },
        { status: 502 },
      );
    }

    return NextResponse.json(
      { message: "Your loan enquiry was sent successfully." },
      { status: 200 },
    );
  } catch (error: unknown) {
    console.error(
      "Loan enquiry error:",
      error instanceof Error ? error.message : "Unknown error",
    );

    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
