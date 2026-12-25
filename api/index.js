const { Telegraf } = require("telegraf");
const axios = require("axios");

const lockedIds = {};
const waitingForUid = {};

// 20-Digit Permanent MSID
const MSID = "98765432101234567890";
const MSID_AUTH_BASE =
  process.env.MSID_AUTH_BASE || "https://ms-apis-pro.vercel.app/f";
const POSTBACK_API_URL =
  process.env.POSTBACK_API_URL ||
  "https://rqa-bot-postback.vercel.app/api/postback";
const VIP_CHANNEL_ID = process.env.VIP_CHANNEL_ID || "-1003779200483";
const AFFILIATE_LINK = "https://broker-qx.pro/sign-up/?lid=2056722";
const PUBLIC_GROUP_LINK = "https://t.me/+WuYZdeEk0HswNGJk";
const SUPPORT_USERNAME = "@RQA_OFFICIAL";

// Custom Emoji IDs mapped from NewsEmoji & RestrictedEmoji (overrideable via Env Vars)
const EMOJI_IDS = {
  vip: process.env.EMOJI_VIP || "5427168083074628963",
  create: process.env.EMOJI_CREATE || "5373001317042101552",
  delete: process.env.EMOJI_DELETE || "5447644880824181073",
  public: process.env.EMOJI_PUBLIC || "5469903029144657419",
  support: process.env.EMOJI_SUPPORT || "5373012449597335010",
  join: process.env.EMOJI_JOIN || "5427009714745517609",
  back: process.env.EMOJI_BACK || "5264727218734524899",
  gem: process.env.EMOJI_GEM || "5427168083074628963",
  arrow: process.env.EMOJI_ARROW || "5416117059207572332",
  link: process.env.EMOJI_LINK || "5375129357373165375",
  fire: process.env.EMOJI_FIRE || "5435957248314579621",
  chart: process.env.EMOJI_CHART || "5244837092042750681",
  warn: process.env.EMOJI_WARN || "5447644880824181073",
  lock: process.env.EMOJI_LOCK || "5472308992514464048",
  info: process.env.EMOJI_INFO || "5334544901428229844",
  crown: process.env.EMOJI_CROWN || "5467406098367521267",
  check: process.env.EMOJI_CHECK || "5427009714745517609",
  key: process.env.EMOJI_KEY || "5330115548900501467",
  meg: process.env.EMOJI_MEG || "5469903029144657419",
  user: process.env.EMOJI_USER || "5373012449597335010",
  clock: process.env.EMOJI_CLOCK || "5451732530048802485",
  wave: process.env.EMOJI_WAVE || "5472055112702629499",
  down: process.env.EMOJI_DOWN || "5470177992950946662",
  handshake: process.env.EMOJI_HANDSHAKE || "5357080225463149588",
  search: process.env.EMOJI_SEARCH || "5188217332748527444",
  id: process.env.EMOJI_ID || "5422683699130933153",
  money: process.env.EMOJI_MONEY || "5375296873982604963",
  deposit: process.env.EMOJI_DEPOSIT || "5409048419211682843",
  withdraw: process.env.EMOJI_WITHDRAW || "5472030678633684592",
  globe: process.env.EMOJI_GLOBE || "5399898266265475100",
  pin: process.env.EMOJI_PIN || "5397782960512444700",
  list: process.env.EMOJI_LIST || "5334882760735598374",
  sparkles: process.env.EMOJI_SPARKLES || "5472164874886846699",
  trophy: process.env.EMOJI_TROPHY || "5409008750893734809",
  rocket: process.env.EMOJI_ROCKET || "5445284980978621387",
  cross: process.env.EMOJI_CROSS || "5465665476971471368",
  phone: process.env.EMOJI_PHONE || "5467539229468793355",
  unlock: process.env.EMOJI_UNLOCK || "5296369303661067030",
};

function escapeHtml(s = "") {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function pe(key, fallback) {
  const id = EMOJI_IDS[key];
  if (id) {
    return `<tg-emoji emoji-id="${escapeHtml(id)}">${fallback}</tg-emoji>`;
  }
  return fallback;
}

async function checkBotActivation() {
  try {
    const sep = MSID_AUTH_BASE.includes("?") ? "&" : "?";
    const response = await axios.get(
      `${MSID_AUTH_BASE}${sep}id=${encodeURIComponent(MSID)}`,
      { timeout: 8000 }
    );
    const data =
      typeof response.data === "string"
        ? response.data.trim()
        : String(response.data);
    return data === "F";
  } catch (err) {
    console.error("Activation Check Error:", err.message);
    return false;
  }
}

function makeBtn({ text, callback_data, url, style, emojiId }) {
  const btn = { text };
  if (callback_data) btn.callback_data = callback_data;
  if (url) btn.url = url;
  if (style) btn.style = style; // "primary" | "success" | "danger"
  if (emojiId) btn.icon_custom_emoji_id = String(emojiId);
  return btn;
}

function getStartKeyboard() {
  return {
    inline_keyboard: [
      [
        makeBtn({
          text: "VIP CHANNEL JOINING PROCESS",
          callback_data: "menu:vip",
          style: "primary",
          emojiId: EMOJI_IDS.vip,
        }),
      ],
      [
        makeBtn({
          text: "HOW TO CREATE QUOTEX NEW ACCOUNT",
          callback_data: "menu:create",
          style: "success",
          emojiId: EMOJI_IDS.create,
        }),
      ],
      [
        makeBtn({
          text: "HOW TO DELETE QUOTEX OLD ACCOUNT",
          callback_data: "menu:delete",
          style: "danger",
          emojiId: EMOJI_IDS.delete,
        }),
      ],
      [
        makeBtn({
          text: "I WANT TO JOIN YOUR PUBLIC CHANNEL",
          callback_data: "menu:public",
          style: "primary",
          emojiId: EMOJI_IDS.public,
        }),
      ],
      [
        makeBtn({
          text: "ANY QUESTION OR PROBLEM",
          callback_data: "menu:support",
          emojiId: EMOJI_IDS.support,
        }),
      ],
    ],
  };
}

function getVipKeyboard() {
  return {
    inline_keyboard: [
      [
        makeBtn({
          text: "I WANT TO JOIN",
          callback_data: "menu:join",
          style: "success",
          emojiId: EMOJI_IDS.join,
        }),
      ],
      [
        makeBtn({
          text: "Back",
          callback_data: "menu:home",
          style: "primary",
          emojiId: EMOJI_IDS.back,
        }),
      ],
    ],
  };
}

function getBackKeyboard() {
  return {
    inline_keyboard: [
      [
        makeBtn({
          text: "Back",
          callback_data: "menu:home",
          style: "primary",
          emojiId: EMOJI_IDS.back,
        }),
      ],
    ],
  };
}

function getStartText(firstName = "Dear") {
  const safeName = escapeHtml(firstName);
  const wave = pe("wave", "👋");
  const down = pe("down", "👇");
  const link = pe("link", "🔗");

  return (
    `<b>${wave} Hy Dear ${safeName}</b>\n\n` +
    `<b>Please enter your Quotex Account ID (only numbers) to verify your registration and unlock VIP CHANNEL JOINING PROCESS.</b>\n\n` +
    `<b>REGISTRATION LINK</b>\n` +
    `<b>${down}${down}${down}</b>\n` +
    `<b>${link} ${escapeHtml(AFFILIATE_LINK)}</b>`
  );
}

function getVipProcessText() {
  const gem = pe("gem", "💎");
  const arr = pe("arrow", "➡️");
  const link = pe("link", "🔗");
  const fire = pe("fire", "⭐");
  const chart = pe("chart", "📈");
  const linkEsc = escapeHtml(AFFILIATE_LINK);

  return (
    `<b>${gem} RQA VIP JOINING PROCESS ${gem}</b>\n\n` +
    `<b>${arr} Create New Account With Our Register link</b>\n\n` +
    `<b>${link} ${linkEsc}</b>\n` +
    `<b>${link} ${linkEsc}</b>\n\n` +
    `<b>${arr} DEPOSIT ONLY $20</b>\n\n` +
    `<b>${arr} SEND YOUR TRADER ID IN THIS BOT</b>\n\n` +
    `<b>${fire} START YOUR TRADING JOURNEY WITH US &amp; EARN DAILY PROFIT ${chart}</b>`
  );
}

function getJoinPromptText() {
  const lock = pe("lock", "🔐");
  const info = pe("info", "ℹ️");
  const warn = pe("warn", "⚠️");
  const arr = pe("arrow", "➡️");

  return (
    `<b>${lock} Almost There!</b>\n\n` +
    `<b>${info} I will check your account and deposit, then give you access to the channel.</b>\n\n` +
    `<b>${warn} Note: Make sure you waited 2–3 minutes after depositing before sending your UID.</b>\n\n` +
    `<b>${arr} Send Your Trader UID Now :-</b>`
  );
}

function getTextsHtml() {
  const arr = pe("arrow", "➡️");
  const link = pe("link", "🔗");
  const key = pe("key", "🔑");
  const check = pe("check", "✅");
  const warn = pe("warn", "⚠️");
  const info = pe("info", "ℹ️");
  const chart = pe("chart", "📊");
  const meg = pe("meg", "📣");
  const user = pe("user", "👤");
  const clock = pe("clock", "⏳");
  const crown = pe("crown", "👑");
  const handshake = pe("handshake", "🤝");
  const sparkles = pe("sparkles", "✨");
  const linkEsc = escapeHtml(AFFILIATE_LINK);

  return {
    create:
      `<b>${sparkles} How to Create a New Quotex Account</b>\n\n` +
      `<b>${arr} 1. Click on my link:</b>\n` +
      `<b>${link} ${linkEsc}</b>\n\n` +
      `<b>${arr} 2. Select Country, put new email and strong password ${key}</b>\n\n` +
      `<b>${arr} 3. Accept terms &amp; conditions</b>\n\n` +
      `<b>${arr} 4. Click on registration – account registration successful.</b>\n\n` +
      `<b>${arr} 5. Check your email – you received a link for verification – verify your email.</b>\n\n` +
      `<b>${arr} 6. Then go to your profile and verify the account with Documents (Identity verification).</b>\n\n` +
      `<b>${check} Done! Your account is ready for deposit.</b>`,

    delete:
      `<b>${warn} How to Delete Your Old Quotex Account</b>\n\n` +
      `<b>${arr} 1. Go to profile option</b>\n\n` +
      `<b>${arr} 2. Scroll down and select delete account</b>\n\n` +
      `<b>${arr} 3. Check your email – you will receive a link for deleting the account</b>\n\n` +
      `<b>${arr} 4. Click on the link you received on email – account is deleted successfully.</b>\n\n` +
      `<b>${info} Now you can register a fresh account using our affiliate link.</b>`,

    publicGroup:
      `<b>${handshake} Welcome to RQA VIP Public Group</b>\n\n` +
      `<b>${chart} Follow money management and risk management to make profit daily</b>\n\n` +
      `<b>${link} Channel link${arr}</b>\n` +
      `<b>${escapeHtml(PUBLIC_GROUP_LINK)}</b>`,

    support:
      `<b>${meg} MESSAGE US FOR INSTANT SUPPORT</b>\n\n` +
      `<b>${user} Contact: ${escapeHtml(SUPPORT_USERNAME)}</b>\n\n` +
      `<b>${clock} We reply within minutes.</b>`,

    help:
      `<b>${crown} How to Use This Bot — Step by Step</b>\n\n` +
      `<b>${arr} Step 1 — Register on Quotex</b>\n` +
      `<b>Use our affiliate link:</b>\n` +
      `<b>${link} ${linkEsc}</b>\n\n` +
      `<b>${arr} Step 2 — Make a Deposit</b>\n` +
      `<b>Minimum deposit: $20 (higher deposit gives more channels)</b>\n\n` +
      `<b>${arr} Step 3 — Find Your UID</b>\n` +
      `<b>Quotex App → Profile → Account ID (UID)</b>\n\n` +
      `<b>${arr} Step 4 — Send Your UID Here</b>\n` +
      `<b>Example: 123456789</b>\n\n` +
      `<b>${arr} Step 5 — Get Access</b>\n` +
      `<b>After verification, click 'Get Access' to receive private invite links.</b>\n\n` +
      `<b>${warn} Important</b>\n` +
      `<b>• You must register through our affiliate link.</b>\n` +
      `<b>• Wait 2-3 minutes after deposit before sending UID.</b>\n` +
      `<b>• Each UID can be used only once.</b>\n\n` +
      `<b>${info} Need help? Contact admin: ${escapeHtml(SUPPORT_USERNAME)}</b>`,
  };
}

async function tgCall(token, method, payload) {
  const res = await axios.post(
    `https://api.telegram.org/bot${token}/${method}`,
    payload,
    { timeout: 10000 }
  );
  return res.data;
}

const parseAmount = (val) => {
  if (val === undefined || val === null) return 0;
  const parsed = parseFloat(val);
  return Number.isNaN(parsed) ? 0 : parsed;
};

function formatLastUpdated(raw) {
  if (!raw) return "N/A";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleString("en-US", { timeZone: "Asia/Karachi" });
}

module.exports = async (req, res) => {
  const { token } = req.query;

  // 1. WEBHOOK SETUP
  if (token && req.method === "GET") {
    try {
      const bot = new Telegraf(token);
      const host = req.headers["x-forwarded-host"] || req.headers.host;
      const protocol = req.headers["x-forwarded-proto"] || "https";
      const webhookUrl = `${protocol}://${host}/api/index?token=${token}`;

      await bot.telegram.setWebhook(webhookUrl, {
        drop_pending_updates: true,
      });

      return res.status(200).json({
        success: true,
        message: "✅ Webhook Successfully Set!",
        url: webhookUrl,
      });
    } catch (err) {
      console.error("Webhook Setup Error:", err);
      if (err.response && err.response.error_code === 429) {
        const retryAfter = err.response.parameters?.retry_after || 1;
        return res.status(429).json({
          error: "Rate Limit Exceeded",
          retry_after: retryAfter,
        });
      }
      return res.status(500).json({
        error: "Webhook Failed",
        details: err.message,
      });
    }
  }

  // 2. BOT WEBHOOK (POST)
  if (token && req.method === "POST") {
    const isAuthorized = await checkBotActivation();
    const update = req.body || {};

    if (!isAuthorized) {
      const chatId =
        update.message?.chat?.id || update.callback_query?.message?.chat?.id;
      if (chatId) {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: `<b>Bot Not Found</b>\n<code>${escapeHtml(MSID)}</code>\n<b>@Magic_Scripts</b>\n<b>Contact To Unlock ${pe("unlock", "🔓")}</b>`,
          parse_mode: "HTML",
        }).catch(() => {});
      }
      return res.status(200).send("Bot Unauthorized");
    }

    try {
      // Inline button callbacks (in-place message edit)
      if (update.callback_query) {
        const cq = update.callback_query;
        const chatId = cq.message?.chat?.id;
        const messageId = cq.message?.message_id;
        const userId = String(cq.from?.id || "");
        const data = cq.data || "";
        const firstName = cq.from?.first_name || "Dear";

        await tgCall(token, "answerCallbackQuery", {
          callback_query_id: cq.id,
        }).catch(() => {});

        if (chatId && messageId) {
          const texts = getTextsHtml();
          let nextText = getStartText(firstName);
          let nextMarkup = getStartKeyboard();

          if (data === "menu:vip") {
            delete waitingForUid[userId];
            nextText = getVipProcessText();
            nextMarkup = getVipKeyboard();
          } else if (data === "menu:join") {
            waitingForUid[userId] = true;
            nextText = getJoinPromptText();
            nextMarkup = getBackKeyboard();
          } else if (data === "menu:create") {
            delete waitingForUid[userId];
            nextText = texts.create;
            nextMarkup = getBackKeyboard();
          } else if (data === "menu:delete") {
            delete waitingForUid[userId];
            nextText = texts.delete;
            nextMarkup = getBackKeyboard();
          } else if (data === "menu:public") {
            delete waitingForUid[userId];
            nextText = texts.publicGroup;
            nextMarkup = getBackKeyboard();
          } else if (data === "menu:support") {
            delete waitingForUid[userId];
            nextText = texts.support;
            nextMarkup = getBackKeyboard();
          } else if (data === "menu:home") {
            delete waitingForUid[userId];
            nextText = getStartText(firstName);
            nextMarkup = getStartKeyboard();
          }

          await tgCall(token, "editMessageText", {
            chat_id: chatId,
            message_id: messageId,
            text: nextText,
            parse_mode: "HTML",
            reply_markup: nextMarkup,
            link_preview_options: { is_disabled: true },
          });
        }

        return res.status(200).json({ ok: true });
      }

      // Commands & text
      const msg = update.message;
      if (!msg || !msg.text) {
        return res.status(200).json({ ok: true });
      }

      const chatId = msg.chat.id;
      const text = msg.text.trim();
      const firstName = msg.from?.first_name || "Dear";
      const telegramId = String(msg.from?.id || "");

      if (text === "/start" || text.startsWith("/start ")) {
        delete waitingForUid[telegramId];
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: getStartText(firstName),
          parse_mode: "HTML",
          reply_markup: getStartKeyboard(),
          link_preview_options: { is_disabled: true },
        });
        return res.status(200).json({ ok: true });
      }

      if (text === "/help" || text.startsWith("/help ")) {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: getTextsHtml().help,
          parse_mode: "HTML",
          reply_markup: getBackKeyboard(),
          link_preview_options: { is_disabled: true },
        });
        return res.status(200).json({ ok: true });
      }

      if (text === "/support" || text.startsWith("/support ")) {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: "<b>RQA OFFICIAL SUPPORT TEAM</b>",
          parse_mode: "HTML",
          reply_markup: {
            inline_keyboard: [
              [
                makeBtn({
                  text: "Contact Support",
                  url: "https://t.me/RQA_OFFICIAL",
                  style: "primary",
                  emojiId: EMOJI_IDS.phone,
                }),
              ],
            ],
          },
        });
        return res.status(200).json({ ok: true });
      }

      // Trader ID Verification Flow
      if (!/^\d+$/.test(text)) {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: `<b>${pe("cross", "❌")} Not a valid ID. Please enter numbers only.</b>`,
          parse_mode: "HTML",
        });
        return res.status(200).json({ ok: true });
      }

      const trader_id = text;
      const alreadyUsedBy = lockedIds[trader_id];
      if (alreadyUsedBy && alreadyUsedBy !== telegramId) {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: `<b>${pe("warn", "⚠️")} Access Denied!</b>\n\n<b>This ID is already registered with another user.</b>`,
          parse_mode: "HTML",
        });
        return res.status(200).json({ ok: true });
      }

      delete waitingForUid[telegramId];

      await tgCall(token, "sendMessage", {
        chat_id: chatId,
        text: `<b>${pe("search", "🔍")} Verifying ID:</b> <code>${escapeHtml(trader_id)}</code>...`,
        parse_mode: "HTML",
      });

      const response = await axios.post(
        POSTBACK_API_URL,
        { checkId: trader_id },
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          timeout: 12000,
        }
      );

      const data = response.data;
      if (data && data.success && data.trader) {
        const t = data.trader;
        const depositAmount = parseAmount(t.total_deposit);
        const withdrawAmount = parseAmount(t.total_withdrawal);
        const depositCount = Number(t.deposit_count || 0);
        const withdrawCount = Number(t.withdrawal_count || 0);
        const netBalance = Number(
          t.net_balance ?? depositAmount - withdrawAmount
        );
        const statusUpper = String(t.status || "REGISTERED").toUpperCase();
        const isReg =
          t.is_registered || statusUpper === "REG" || statusUpper === "DEP"
            ? `${pe("check", "✅")} Verified`
            : `${pe("warn", "⚠️")} Pending`;
        const isEmailConf =
          t.is_email_confirmed || statusUpper === "CONF"
            ? `${pe("check", "✅")} Confirmed`
            : `${pe("cross", "❌")} Unconfirmed`;
        const isFTD =
          t.is_ftd || depositAmount > 0
            ? `${pe("check", "✅")} Yes`
            : `${pe("cross", "❌")} No`;

        const linkId = t.link_id || "N/A";
        const clickId = t.click_id || "N/A";
        const eventId = t.last_event_id || t.event_id || "N/A";
        const siteId = t.site_id || "N/A";
        const lastUpdated = formatLastUpdated(t.refreshed_at || t.last_updated);

        const fullInfoText =
          `<b>${pe("chart", "📊")} COMPLETE ACCOUNT PROFILE INFO</b>\n` +
          `<b>━━━━━━━━━━━━━━━━━━</b>\n` +
          `<b>${pe("id", "🆔")} Trader ID:</b> <code>${escapeHtml(t.uid || trader_id)}</code>\n` +
          `<b>${pe("money", "💰")} Net Balance:</b> <b>$${netBalance.toFixed(2)}</b>\n` +
          `<b>${pe("deposit", "💵")} Total Deposit:</b> <b>$${depositAmount.toFixed(2)}</b> (${depositCount}x)\n` +
          `<b>${pe("withdraw", "💸")} Total Withdrawal:</b> <b>$${withdrawAmount.toFixed(2)}</b> (${withdrawCount}x)\n` +
          `<b>${pe("globe", "🌍")} Country / Region:</b> <b>${escapeHtml(t.country || "Unknown")}</b>\n` +
          `<b>${pe("pin", "📌")} Account Status:</b> <b>${escapeHtml(statusUpper)}</b>\n\n` +
          `<b>${pe("list", "📋")} VERIFICATION STATUS</b>\n` +
          `<b>• Registration:</b> ${isReg}\n` +
          `<b>• Email Status:</b> ${isEmailConf}\n` +
          `<b>• First Deposit (FTD):</b> ${isFTD}\n\n` +
          `<b>${pe("link", "🔗")} TRACKING DATA</b>\n` +
          `<b>• Link ID (LID):</b> <code>${escapeHtml(linkId)}</code>\n` +
          `<b>• Click ID (CID):</b> <code>${escapeHtml(clickId)}</code>\n` +
          `<b>• Event ID (EID):</b> <code>${escapeHtml(eventId)}</code>\n` +
          `<b>• Site ID (SID):</b> <code>${escapeHtml(siteId)}</code>\n` +
          `<b>${pe("clock", "⏱")} Last Updated:</b> <code>${escapeHtml(lastUpdated)}</code>\n` +
          `<b>━━━━━━━━━━━━━━━━━━</b>`;

        if (depositAmount >= 10) {
          lockedIds[trader_id] = telegramId;
          await tgCall(token, "sendMessage", {
            chat_id: chatId,
            text: `${fullInfoText}\n\n<b>${pe("sparkles", "✨")} Status: Qualified for VIP Signals!</b>`,
            parse_mode: "HTML",
          });

          try {
            const inviteLinkObj = await tgCall(token, "createChatInviteLink", {
              chat_id: VIP_CHANNEL_ID,
              member_limit: 1,
              name: `Member: ${t.uid || trader_id}`,
            });

            const inviteLink = inviteLinkObj?.result?.invite_link;
            if (inviteLink) {
              await tgCall(token, "sendMessage", {
                chat_id: chatId,
                text: `<b>${pe("trophy", "🏆")} Congratulations!</b>\n\n<b>You have been granted access to our RQA VIP Signals Channel (one-time link).</b>`,
                parse_mode: "HTML",
                reply_markup: {
                  inline_keyboard: [
                    [
                      makeBtn({
                        text: "JOIN VIP CHANNEL NOW",
                        url: inviteLink,
                        style: "success",
                        emojiId: EMOJI_IDS.rocket,
                      }),
                    ],
                  ],
                },
              });
            }
          } catch (linkErr) {
            console.error("Link Gen Error:", linkErr.message);
            await tgCall(token, "sendMessage", {
              chat_id: chatId,
              text: `<b>${pe("warn", "⚠️")} Account verified, but failed to generate invite link. Ensure bot is Admin with Invite Users permission.</b>`,
              parse_mode: "HTML",
            });
          }
        } else {
          await tgCall(token, "sendMessage", {
            chat_id: chatId,
            text: `${fullInfoText}\n\n<b>${pe("warn", "⚠️")} Deposit Required: Minimum $10 deposit needed to unlock RQA VIP Channel.</b>`,
            parse_mode: "HTML",
          });
        }
      } else {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: `<b>${pe("cross", "❌")} Account Not Found</b>\n\n<b>Register here first:</b>\n<b>${escapeHtml(AFFILIATE_LINK)}</b>`,
          parse_mode: "HTML",
          link_preview_options: { is_disabled: true },
        });
      }

      return res.status(200).json({ ok: true });
    } catch (error) {
      if (error.response && error.response.status === 404) {
        await tgCall(token, "sendMessage", {
          chat_id: update.message?.chat?.id,
          text: `<b>${pe("cross", "❌")} Account Not Found</b>\n\n<b>Register here first:</b>\n<b>${escapeHtml(AFFILIATE_LINK)}</b>`,
          parse_mode: "HTML",
          link_preview_options: { is_disabled: true },
        }).catch(() => {});
        return res.status(200).json({ ok: true });
      }

      console.error("Bot Error:", error.message);
      return res.status(200).json({ ok: true });
    }
  }

  return res.status(403).send("Invalid Request.");
};
