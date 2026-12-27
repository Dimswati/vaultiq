
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const {
      address,
      chainId,
      network,
      provider,
      bnbBalance,
      usdtBalance,
    } = await request.json();

    if (
      typeof address !== "string" ||
      !/^0x[a-fA-F0-9]{40}$/.test(address) ||
      chainId !== 56 ||
      typeof network !== "string" ||
      typeof provider !== "string" ||
      typeof bnbBalance !== "string" ||
      typeof usdtBalance !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid notification data" },
        { status: 400 }
      );
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
      console.error("Missing Telegram environment variables.");

      return NextResponse.json(
        { error: "Telegram is not configured" },
        { status: 500 }
      );
    }

    const message = `
🔔 NEW VAULTIQ WALLET CONNECTION

👛 Wallet Address:
${address}

⛓ Chain ID:
${chainId}

🌐 Network:
${network}

📱 Wallet Provider:
${provider}

💰 BNB Balance:
${bnbBalance} BNB

💵 USDT Balance:
${usdtBalance} USDT

✅ Status: Successfully connected
    `.trim();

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
        cache: "no-store",
      }
    );

    const result = await telegramResponse.json();

    if (!telegramResponse.ok || !result.ok) {
      console.error("Telegram API error:", result);

      return NextResponse.json(
        { error: "Failed to send Telegram notification" },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Telegram notification error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
