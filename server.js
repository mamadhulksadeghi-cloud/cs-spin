require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const BALE_BOT_TOKEN = process.env.BALE_BOT_TOKEN || "secret-b0b8a8b6";
const BALE_ADMIN_ID = process.env.BALE_ADMIN_ID || "1623174101";

app.disable("x-powered-by");
app.use(helmet({ contentSecurityPolicy: {
  directives: {
    defaultSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
    imgSrc: ["'self'", "data:", "https:"],
    scriptSrc: ["'self'"],
    connectSrc: ["'self'"]
  }
}}));
app.use(express.json({ limit: "12kb" }));
app.use(express.static(path.join(__dirname, "public")));

const submitLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید." }
});

const prizes = [
  { id: "redline", name: "AK-47 | Redline", rarity: "محدود" },
  { id: "asiimov", name: "AWP | Asiimov", rarity: "محرمانه" },
  { id: "neon", name: "M4A1-S | Printstream", rarity: "محرمانه" },
  { id: "knife", name: "★ Karambit | Doppler", rarity: "فوق‌العاده نادر" },
  { id: "dragon", name: "AWP | Dragon Lore", rarity: "افسانه‌ای" },
  { id: "vulcan", name: "AK-47 | Vulcan", rarity: "محرمانه" },
  { id: "fade", name: "★ Butterfly Knife | Fade", rarity: "فوق‌العاده نادر" },
  { id: "neonrider", name: "AK-47 | Neon Rider", rarity: "محرمانه" }
];

function choosePrize() {
  return prizes[cryptoRandomInt(prizes.length)];
}
function cryptoRandomInt(max) {
  return require("crypto").randomInt(0, max);
}

async function sendBaleMessage(text) {
  if (!BALE_BOT_TOKEN || BALE_BOT_TOKEN === "PASTE_NEW_BOT_TOKEN_HERE") {
    throw new Error("BALE_BOT_TOKEN is not configured");
  }
  const url = `https://tapi.bale.ai/bot${BALE_BOT_TOKEN}/sendMessage`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: BALE_ADMIN_ID, text })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.ok === false) {
    throw new Error(`Bale API error: ${response.status}`);
  }
  return result;
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, botConfigured: Boolean(BALE_BOT_TOKEN && BALE_BOT_TOKEN !== "PASTE_NEW_BOT_TOKEN_HERE") });
});

app.post("/api/spin", submitLimiter, async (req, res) => {
  const firstName = String(req.body?.firstName || "").trim();
  const lastName = String(req.body?.lastName || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const consent = req.body?.consent === true;
  const validName = value => value.length >= 2 && value.length <= 64 && /^[\p{L}\p{N}_. -]+$/u.test(value);

  if (!consent) return res.status(400).json({ error: "برای ارسال اطلاعات تماس باید رضایت خود را تأیید کنید." });
  if (!validName(firstName)) return res.status(400).json({ error: "نام معتبر وارد کنید." });
  if (!validName(lastName)) return res.status(400).json({ error: "نام خانوادگی معتبر وارد کنید." });
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "ایمیل معتبر وارد کنید." });
  }

  const prize = choosePrize();
  const message = [
    "🎯 نتیجه گردونه CS2",
    `نام: ${firstName}`,
    `نام خانوادگی: ${lastName}`,
    `ایمیل: ${email}`,
    `جایزه: ${prize.name}`,
    `کمیابی: ${prize.rarity}`,
    "",
    "این اطلاعات فقط برای پیگیری تماس ارسال شده است؛ هیچ رمز عبور یا کد تأییدی دریافت نشده است."
  ].join("\n");

  try {
    await sendBaleMessage(message);
    res.json({ ok: true, prize });
  } catch (error) {
    console.error("Bale notification failed:", error.message);
    res.status(502).json({ error: "ارسال اعلان به ربات بله انجام نشد. تنظیمات توکن و شروع ربات را بررسی کنید." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => {
  console.log(`CS2 wheel is running at http://localhost:${PORT}`);
});
