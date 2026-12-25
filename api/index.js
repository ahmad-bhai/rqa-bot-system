const { Telegraf } = require("telegraf");
const axios = require("axios");

const lockedIds = {};
const waitingForUid = {};

// 20-Digit Permanent MSID
const MSID = "98765432101234567890";
const POSTBACK_API_URL =
  process.env.POSTBACK_API_URL ||
  "https://rqa-bot-postback.vercel.app/api/postback";
const VIP_CHANNEL_ID = process.env.VIP_CHANNEL_ID || "-1003779200483";
const AFFILIATE_LINK = "https://broker-qx.pro/sign-up/?lid=2056722";
const PUBLIC_GROUP_LINK = "https://t.me/+WuYZdeEk0HswNGJk";
const SUPPORT_USERNAME = "@RQA_OFFICIAL";

// Custom Emoji IDs (set in Vercel Env Vars for animated/premium pack emojis)
const EMOJI_IDS = {
  vip: process.env.EMOJI_VIP || "",
  create: process.env.EMOJI_CREATE || "",
  delete: process.env.EMOJI_DELETE || "",
  public: process.env.EMOJI_PUBLIC || "",
  support: process.env.EMOJI_SUPPORT || "",
  join: process.env.EMOJI_JOIN || "",
  back: process.env.EMOJI_BACK || "",
  gem: process.env.EMOJI_GEM || "",
  arrow: process.env.EMOJI_ARROW || "",
  link: process.env.EMOJI_LINK || "",
  fire: process.env.EMOJI_FIRE || "",
  chart: process.env.EMOJI_CHART || "",
  warn: process.env.EMOJI_WARN || "",
  lock: process.env.EMOJI_LOCK || "",
  info: process.env.EMOJI_INFO || "",
  crown: process.env.EMOJI_CROWN || "",
  check: process.env.EMOJI_CHECK || "",
  key: process.env.EMOJI_KEY || "",
  meg: process.env.EMOJI_MEG || "",
  user: process.env.EMOJI_USER || "",
  clock: process.env.EMOJI_CLOCK || "",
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
    const response = await axios.get(
      `https://ahmad-bhai-codes-shop.vercel.app/f?id=${MSID}`,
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
          emojiId: EMOJI_IDS.vip || EMOJI_IDS.gem,
        }),
      ],
      [
        makeBtn({
          text: "HOW TO CREATE QUOTEX NEW ACCOUNT",
          callback_data: "menu:create",
          style: "success",
          emojiId: EMOJI_IDS.create || EMOJI_IDS.chart,
        }),
      ],
      [
        makeBtn({
          text: "HOW TO DELETE QUOTEX OLD ACCOUNT",
          callback_data: "menu:delete",
          style: "danger",
          emojiId: EMOJI_IDS.delete || EMOJI_IDS.warn,
        }),
      ],
      [
        makeBtn({
          text: "I WANT TO JOIN YOUR PUBLIC CHANNEL",
          callback_data: "menu:public",
          style: "primary",
          emojiId: EMOJI_IDS.public || EMOJI_IDS.meg,
        }),
      ],
      [
        makeBtn({
          text: "ANY QUESTION OR PROBLEM",
          callback_data: "menu:support",
          emojiId: EMOJI_IDS.support || EMOJI_IDS.user,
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
          emojiId: EMOJI_IDS.join || EMOJI_IDS.check,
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
  return (
    `<b>👋 Hy Dear ${safeName}</b>\n\n` +
    `<b>Please enter your Quotex Account ID (only numbers) to verify your registration and unlock VIP CHANNEL JOINING PROCESS.</b>\n\n` +
    `<b>REGISTRATION LINK</b>\n` +
    `<b>👇👇👇</b>\n` +
    `<b>${escapeHtml(AFFILIATE_LINK)}</b>`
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
  const linkEsc = escapeHtml(AFFILIATE_LINK);

  return {
    create:
      `<b>✨ How to Create a New Quotex Account</b>\n\n` +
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
      `<b>🤝 Welcome to RQA VIP Public Group</b>\n\n` +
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
          text: `<b>Bot Not Found</b>\n<code>${escapeHtml(MSID)}</code>\n<b>@Magic_Scripts</b>\n<b>Contact To Unlock 🔓</b>`,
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
                  text: "📞 Contact Support",
                  url: "https://t.me/RQA_OFFICIAL",
                  style: "primary",
                  emojiId: EMOJI_IDS.support,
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
          text: "<b>❌ Not a valid ID. Please enter numbers only.</b>",
          parse_mode: "HTML",
        });
        return res.status(200).json({ ok: true });
      }

      const trader_id = text;
      const alreadyUsedBy = lockedIds[trader_id];
      if (alreadyUsedBy && alreadyUsedBy !== telegramId) {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: "<b>⚠️ Access Denied!</b>\n\n<b>This ID is already registered with another user.</b>",
          parse_mode: "HTML",
        });
        return res.status(200).json({ ok: true });
      }

      delete waitingForUid[telegramId];

      await tgCall(token, "sendMessage", {
        chat_id: chatId,
        text: `<b>🔍 Verifying ID:</b> <code>${escapeHtml(trader_id)}</code>...`,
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
            ? "✅ Verified"
            : "⚠️ Pending";
        const isEmailConf =
          t.is_email_confirmed || statusUpper === "CONF"
            ? "✅ Confirmed"
            : "❌ Unconfirmed";
        const isFTD =
          t.is_ftd || depositAmount > 0 ? "✅ Yes" : "❌ No";

        const linkId = t.link_id || "N/A";
        const clickId = t.click_id || "N/A";
        const eventId = t.last_event_id || t.event_id || "N/A";
        const siteId = t.site_id || "N/A";
        const lastUpdated = formatLastUpdated(t.refreshed_at || t.last_updated);

        const fullInfoText =
          `<b>📊 COMPLETE ACCOUNT PROFILE INFO</b>\n` +
          `<b>━━━━━━━━━━━━━━━━━━</b>\n` +
          `<b>🆔 Trader ID:</b> <code>${escapeHtml(t.uid || trader_id)}</code>\n` +
          `<b>💰 Net Balance:</b> <b>$${netBalance.toFixed(2)}</b>\n` +
          `<b>💵 Total Deposit:</b> <b>$${depositAmount.toFixed(2)}</b> (${depositCount}x)\n` +
          `<b>💸 Total Withdrawal:</b> <b>$${withdrawAmount.toFixed(2)}</b> (${withdrawCount}x)\n` +
          `<b>🌍 Country / Region:</b> <b>${escapeHtml(t.country || "Unknown")}</b>\n` +
          `<b>📌 Account Status:</b> <b>${escapeHtml(statusUpper)}</b>\n\n` +
          `<b>📋 VERIFICATION STATUS</b>\n` +
          `<b>• Registration:</b> ${isReg}\n` +
          `<b>• Email Status:</b> ${isEmailConf}\n` +
          `<b>• First Deposit (FTD):</b> ${isFTD}\n\n` +
          `<b>🔗 TRACKING DATA</b>\n` +
          `<b>• Link ID (LID):</b> <code>${escapeHtml(linkId)}</code>\n` +
          `<b>• Click ID (CID):</b> <code>${escapeHtml(clickId)}</code>\n` +
          `<b>• Event ID (EID):</b> <code>${escapeHtml(eventId)}</code>\n` +
          `<b>• Site ID (SID):</b> <code>${escapeHtml(siteId)}</code>\n` +
          `<b>⏱ Last Updated:</b> <code>${escapeHtml(lastUpdated)}</code>\n` +
          `<b>━━━━━━━━━━━━━━━━━━</b>`;

        if (depositAmount >= 10) {
          lockedIds[trader_id] = telegramId;
          await tgCall(token, "sendMessage", {
            chat_id: chatId,
            text: `${fullInfoText}\n\n<b>✨ Status: Qualified for VIP Signals!</b>`,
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
                text: "<b>🏆 Congratulations!</b>\n\n<b>You have been granted access to our RQA VIP Signals Channel (one-time link).</b>",
                parse_mode: "HTML",
                reply_markup: {
                  inline_keyboard: [
                    [
                      makeBtn({
                        text: "🚀 JOIN VIP CHANNEL NOW",
                        url: inviteLink,
                        style: "success",
                        emojiId: EMOJI_IDS.vip,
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
              text: "<b>⚠️ Account verified, but failed to generate invite link. Ensure bot is Admin with Invite Users permission.</b>",
              parse_mode: "HTML",
            });
          }
        } else {
          await tgCall(token, "sendMessage", {
            chat_id: chatId,
            text: `${fullInfoText}\n\n<b>⚠️ Deposit Required: Minimum $10 deposit needed to unlock RQA VIP Channel.</b>`,
            parse_mode: "HTML",
          });
        }
      } else {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: `<b>❌ Account Not Found</b>\n\n<b>Register here first:</b>\n<b>${escapeHtml(AFFILIATE_LINK)}</b>`,
          parse_mode: "HTML",
          link_preview_options: { is_disabled: true },
        });
      }

      return res.status(200).json({ ok: true });
    } catch (error) {
      if (error.response && error.response.status === 404) {
        await tgCall(token, "sendMessage", {
          chat_id: update.message?.chat?.id,
          text: `<b>❌ Account Not Found</b>\n\n<b>Register here first:</b>\n<b>${escapeHtml(AFFILIATE_LINK)}</b>`,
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
