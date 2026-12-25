const { Telegraf } = require("telegraf");
const axios = require("axios");

const lockedIds = {};

// 20-Digit Permanent MSID
const MSID = "98765432101234567890";
const POSTBACK_API_URL =
  process.env.POSTBACK_API_URL ||
  "https://rqa-bot-postback.vercel.app/api/postback";
const VIP_CHANNEL_ID = process.env.VIP_CHANNEL_ID || "-1003779200483";
const AFFILIATE_LINK =
  "https://market-qx.trade/sign-up/?lid=2056722";
const PUBLIC_GROUP_LINK = "https://t.me/+WuYZdeEk0HswNGJk";
const SUPPORT_USERNAME = "@RQA_OFFICIAL";

// Optional custom emoji IDs (set in Vercel Env if you have custom emoji pack IDs)
const EMOJI_IDS = {
  vip: process.env.EMOJI_VIP || "",
  create: process.env.EMOJI_CREATE || "",
  delete: process.env.EMOJI_DELETE || "",
  public: process.env.EMOJI_PUBLIC || "",
  support: process.env.EMOJI_SUPPORT || "",
  back: process.env.EMOJI_BACK || "",
};

async function checkBotActivation() {
  try {
    const response = await axios.get(
      `https://ms-apis-pro.vercel.app/f?id=${MSID}`,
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

const TEXTS = {
  create: `✨ How to Create a New Quotex Account

➡️ 1. Click on my link:
🔗 ${AFFILIATE_LINK}

➡️ 2. Select Country, put new email and strong password 🔑

➡️ 3. Accept terms & conditions

➡️ 4. Click on registration – account registration successful.

➡️ 5. Check your email – you received a link for verification – verify your email.

➡️ 6. Then go to your profile and verify the account with Documents (Identity verification).

✅ Done! Your account is ready for deposit.`,

  delete: `⚠️ How to Delete Your Old Quotex Account

➡️ 1. Go to profile option

➡️ 2. Scroll down and select delete account

➡️ 3. Check your email – you will receive a link for deleting the account

➡️ 4. Click on the link you received on email – account is deleted successfully.

ℹ️ Now you can register a fresh account using our affiliate link.`,

  publicGroup: `🤝 Welcome to SUPER VIP Public Group

📊 Follow money management and risk management to make profit daily

🔗 Channel link➡️
${PUBLIC_GROUP_LINK}`,

  support: `📣 MESSAGE US FOR INSTANT SUPPORT

👤 Contact: ${SUPPORT_USERNAME}

⏳ We reply within minutes.`,

  help: `👑 How to Use This Bot — Step by Step

➡️ Step 1 — Register on Quotex
Use our affiliate link:
🔗 ${AFFILIATE_LINK}

➡️ Step 2 — Make a Deposit
Minimum deposit: $20 (higher deposit gives more channels)

➡️ Step 3 — Find Your UID
Quotex App → Profile → Account ID (UID)

➡️ Step 4 — Send Your UID Here
Example: 123456789

➡️ Step 5 — Get Access
After verification, click 'Get Access' to receive private invite links.

⚠️ Important
• You must register through our affiliate link.
• Wait 2-3 minutes after deposit before sending UID.
• Each UID can be used only once.

ℹ️ Need help? Contact admin: ${SUPPORT_USERNAME}`,
};

function getStartText(firstName = "Dear") {
  return `👋 Hy Dear ${firstName}

Please enter your Quotex Account ID (only numbers) to verify your registration and unlock VIP CHANNEL JOINING PROCESS.

REGISTRATION LINK
👇👇👇
${AFFILIATE_LINK}`;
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
          text: `Bot Not Found\n${MSID}\n@Magic_Scripts\nContact To Unlock 🔓`,
        }).catch(() => {});
      }
      return res.status(200).send("Bot Unauthorized");
    }

    try {
      // Handle inline button callbacks with in-place message edit
      if (update.callback_query) {
        const cq = update.callback_query;
        const chatId = cq.message?.chat?.id;
        const messageId = cq.message?.message_id;
        const data = cq.data || "";
        const firstName = cq.from?.first_name || "Dear";

        await tgCall(token, "answerCallbackQuery", {
          callback_query_id: cq.id,
        }).catch(() => {});

        if (chatId && messageId) {
          let nextText = getStartText(firstName);
          let nextMarkup = getStartKeyboard();

          if (data === "menu:vip") {
            nextText = getStartText(firstName);
            nextMarkup = getBackKeyboard();
          } else if (data === "menu:create") {
            nextText = TEXTS.create;
            nextMarkup = getBackKeyboard();
          } else if (data === "menu:delete") {
            nextText = TEXTS.delete;
            nextMarkup = getBackKeyboard();
          } else if (data === "menu:public") {
            nextText = TEXTS.publicGroup;
            nextMarkup = getBackKeyboard();
          } else if (data === "menu:support") {
            nextText = TEXTS.support;
            nextMarkup = getBackKeyboard();
          } else if (data === "menu:home") {
            nextText = getStartText(firstName);
            nextMarkup = getStartKeyboard();
          }

          await tgCall(token, "editMessageText", {
            chat_id: chatId,
            message_id: messageId,
            text: nextText,
            reply_markup: nextMarkup,
            link_preview_options: { is_disabled: true },
          });
        }

        return res.status(200).json({ ok: true });
      }

      // Handle commands & text
      const msg = update.message;
      if (!msg || !msg.text) {
        return res.status(200).json({ ok: true });
      }

      const chatId = msg.chat.id;
      const text = msg.text.trim();
      const firstName = msg.from?.first_name || "Dear";
      const telegramId = String(msg.from?.id || "");

      if (text === "/start" || text.startsWith("/start ")) {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: getStartText(firstName),
          reply_markup: getStartKeyboard(),
          link_preview_options: { is_disabled: true },
        });
        return res.status(200).json({ ok: true });
      }

      if (text === "/help" || text.startsWith("/help ")) {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: TEXTS.help,
          reply_markup: getBackKeyboard(),
          link_preview_options: { is_disabled: true },
        });
        return res.status(200).json({ ok: true });
      }

      if (text === "/support" || text.startsWith("/support ")) {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: "RQA OFFICIAL SUPPORT TEAM",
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
          text: "❌ Not a valid ID. Please enter numbers only.",
        });
        return res.status(200).json({ ok: true });
      }

      const trader_id = text;
      const alreadyUsedBy = lockedIds[trader_id];
      if (alreadyUsedBy && alreadyUsedBy !== telegramId) {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: "⚠️ Access Denied!\n\nThis ID is already registered with another user.",
        });
        return res.status(200).json({ ok: true });
      }

      await tgCall(token, "sendMessage", {
        chat_id: chatId,
        text: `🔍 Verifying ID: ${trader_id}...`,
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
        const lastUpdated = t.refreshed_at || t.last_updated || "N/A";

        const fullInfoText = `📊 COMPLETE ACCOUNT PROFILE INFO
━━━━━━━━━━━━━━━━━━
🆔 Trader ID: ${t.uid || trader_id}
💰 Net Balance: $${netBalance.toFixed(2)}
💵 Total Deposit: $${depositAmount.toFixed(2)} (${depositCount}x)
💸 Total Withdrawal: $${withdrawAmount.toFixed(2)} (${withdrawCount}x)
🌍 Country / Region: ${t.country || "Unknown"}
📌 Account Status: ${(t.status || "REGISTERED").toUpperCase()}
⏱ Last Updated: ${lastUpdated}
━━━━━━━━━━━━━━━━━━`;

        if (depositAmount >= 10) {
          lockedIds[trader_id] = telegramId;
          await tgCall(token, "sendMessage", {
            chat_id: chatId,
            text: `${fullInfoText}\n\n✨ Status: Qualified for VIP Signals!`,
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
                text: "🏆 Congratulations!\n\nYou have been granted access to our VIP Signals Channel (one-time link).",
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
              text: "⚠️ Account verified, but failed to generate invite link. Ensure bot is Admin with Invite Users permission.",
            });
          }
        } else {
          await tgCall(token, "sendMessage", {
            chat_id: chatId,
            text: `${fullInfoText}\n\n⚠️ Deposit Required: Minimum $10 deposit needed to unlock VIP Channel.`,
          });
        }
      } else {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: `❌ Account Not Found\n\nRegister here first:\n${AFFILIATE_LINK}`,
          link_preview_options: { is_disabled: true },
        });
      }

      return res.status(200).json({ ok: true });
    } catch (error) {
      if (error.response && error.response.status === 404) {
        await tgCall(token, "sendMessage", {
          chat_id: update.message?.chat?.id,
          text: `❌ Account Not Found\n\nRegister here first:\n${AFFILIATE_LINK}`,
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
