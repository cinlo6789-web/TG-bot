/* ============================================================
 * Telegram Bot —— 单文件可运行版本（Webhook / 长轮询 双模式）
 * 修复要点：409 Conflict、注册静默失败、路径拼接、密钥空串、
 *           allowed_updates 覆盖不全、长轮询无容错、死代码等
 * 运行环境：Node.js >= 18（依赖内置 fetch）
 * ============================================================ */
require('dotenv').config();
const express = require('express');

/* ---------- 环境变量 ---------- */
const BOT_TOKEN = (process.env.BOT_TOKEN || '').trim();
const API_BASE = `https://api.telegram.org/bot${BOT_TOKEN}`;
const PORT = Number(process.env.PORT) || 3000;
const USE_WEBHOOK = String(process.env.USE_WEBHOOK || 'false').toLowerCase() === 'true';
const WEBHOOK_URL = (process.env.WEBHOOK_URL || '').trim();
const WEBHOOK_SECRET = (process.env.WEBHOOK_SECRET || '').trim();

/* ---------- 业务常量（按需替换成你自己的内容） ---------- */
const PRODUCT_IMG_URL = process.env.PRODUCT_IMG_URL || 'https://example.com/product.jpg';
const VIP_URL = process.env.VIP_URL || 'https://example.com/vip';
const SERVICE_TEXT = '📞 联系客服</b>\n如需咨询或报价，请直接在本对话中留言，我们会尽快联系你。';
const VIP_TEXT = '🏆 VIP 体验馆</b>\nVIP 体验馆已开放，点击下方按钮进入演示站。';

const BTN_PRODUCT = 'KM产品简介';
const BTN_SERVICE = '联系客服';
const BTN_VIP = 'VIP体验馆';

const mainKeyboard = {
  keyboard: [
    [BTN_PRODUCT, BTN_SERVICE],
    [BTN_VIP],
  ],
  resize_keyboard: true,
};

/* ---------- 通用 API 调用 ---------- */
async function callApi(method, payload = {}) {
  try {
    const res = await fetch(`${API_BASE}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!data.ok) {
      console.error(`[API] ${method} 调用失败: ${data.description || JSON.stringify(data)}`);
    }
    return data;
  } catch (err) {
    console.error(`[API] ${method} 请求异常: ${err.message}`);
    return { ok: false, description: err.message };
  }
}

/* ---------- 消息发送封装 ---------- */
function sendMessage(chatId, text, extra = {}) {
  return callApi('sendMessage', {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    ...extra,
  });
}

function sendPhoto(chatId, photo, extra = {}) {
  return callApi('sendPhoto', {
    chat_id: chatId,
    photo,
    parse_mode: 'HTML',
    ...extra,
  });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ---------- 消息处理 ---------- */
async function handleUpdate(update) {
  try {
    // 处理内联按钮回调，避免点击无响应
    if (update.callback_query) {
      const cq = update.callback_query;
      await callApi('answerCallbackQuery', { callback_query_id: cq.id });
      if (cq.message && cq.message.chat) {
        return sendMessage(cq.message.chat.id, VIP_TEXT, {
          reply_markup: { inline_keyboard: [[{ text: '🚀 U站演示站', url: VIP_URL }]] },
        });
      }
      return;
    }

    const message = update.message || update.edited_message;
    if (!message) return;

    const chatId = message.chat.id;

    if (!message.text) {
      return sendMessage(chatId, '当前仅支持文字指令，请点击下方菜单按钮选择服务。', {
        reply_markup: mainKeyboard,
      });
    }

    const text = message.text.trim();

    if (text === '/start' || text === '/menu') {
      return sendMessage(
        chatId,
        '👋 欢迎使用 KM 智能助手</b>\n请点击下方按钮选择你需要的服务：',
        { reply_markup: mainKeyboard }
      );
    }

    if (text === BTN_PRODUCT) {
      return sendPhoto(chatId, PRODUCT_IMG_URL, {
        caption:
          '📦 KM 产品简介</b>\n' +
          '- 只需 1 万开版费\n' +
          '- 定制系统快速搭建，配套技术支持，助力业务起步\n' +
          '- 提供技术、客服、运营、财务及后期运维的独立代理后台\n' +
          '需要详细资料或报价，请点击「联系客服」。',
        reply_markup: mainKeyboard,
      });
    }

    if (text === BTN_SERVICE) {
      return sendMessage(chatId, SERVICE_TEXT, { reply_markup: mainKeyboard });
    }

    if (text === BTN_VIP) {
      const inlineKeyboard = {
        inline_keyboard: [[{ text: '🚀 U站演示站', url: VIP_URL }]],
      };
      return sendMessage(chatId, VIP_TEXT, { reply_markup: inlineKeyboard });
    }

    return sendMessage(chatId, '暂不支持该指令，请点击下方菜单按钮选择服务。', {
      reply_markup: mainKeyboard,
    });
  } catch (err) {
    console.error('[handleUpdate] 处理消息异常:', err);
  }
}

/* ---------- 长轮询模式 ---------- */
let polling = false;
let offset = 0;
let consecutiveConflicts = 0;
const MAX_CONFLICT_RETRY = 5;

async function startPolling() {
  if (polling) return;
  polling = true;
  console.log('已启动长轮询模式，正在等待用户消息...');

  while (polling) {
    try {
      const data = await callApi('getUpdates', {
        offset,
        timeout: 30,
        allowed_updates: ['message', 'edited_message', 'callback_query'],
      });

      if (data && data.ok && Array.isArray(data.result)) {
        consecutiveConflicts = 0;
        for (const update of data.result) {
          offset = update.update_id + 1;
          handleUpdate(update).catch((err) =>
            console.error('[handleUpdate] 单条消息处理失败:', err)
          );
        }
      } else if (data && !data.ok) {
        const desc = data.description || '';
        if (/conflict/i.test(desc)) {
          consecutiveConflicts += 1;
          console.error(`[长轮询] 检测到409冲突，第${consecutiveConflicts}次重试`);
          if (consecutiveConflicts >= MAX_CONFLICT_RETRY) {
            console.error('[长轮询] 冲突次数过多，清理残留Webhook后重试');
            await callApi('deleteWebhook', { drop_pending_updates: false });
          }
        } else {
          console.error('[长轮询] getUpdates 失败:', desc);
        }
        await sleep(5000);
      }
    } catch (err) {
      console.error('[长轮询] 请求异常:', err.message);
      await sleep(1000);
    }
  }

  console.log('长轮询已退出');
}

/* ---------- HTTP 服务（两种模式共用） ---------- */
const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => res.status(200).send('Telegram bot is running.'));
app.get('/health', (req, res) => res.status(200).json({ ok: true, mode: USE_WEBHOOK ? 'webhook' : 'polling' }));

async function startWebhookMode() {
  if (!WEBHOOK_URL) {
    console.error('[启动失败] USE_WEBHOOK=true 时必须配置 WEBHOOK_URL。');
    process.exit(1);
  }

  const baseUrl = WEBHOOK_URL.replace(/\/+$/, '');
  const webhookPath =`/webhook/${WEBHOOK_SECRET || 'telegram'}`;
  const fullWebhookUrl = `${baseUrl}${webhookPath}`;

  app.post(webhookPath, (req, res) => {
    // 校验 Telegram 官方请求头，防止伪造消息
    if (WEBHOOK_SECRET && req.get('x-telegram-bot-api-secret-token') !== WEBHOOK_SECRET) {
      return res.sendStatus(401);
    }
    res.sendStatus(200); // 先应答，再异步处理
    handleUpdate(req.body).catch((err) => console.error('[handleUpdate] 异常:', err));
  });

  const server = app.listen(PORT, async () => {
    console.log(`Webhook 服务已监听端口 ${PORT}`);

    try {
      // 先清掉遗留的 Webhook / 长轮询状态，再注册新地址
      await callApi('deleteWebhook', { drop_pending_updates: false });

      const payload = {
        url: fullWebhookUrl,
        allowed_updates: ['message', 'edited_message', 'callback_query'],
      };
      if (WEBHOOK_SECRET) payload.secret_token = WEBHOOK_SECRET;

      const result = await callApi('setWebhook', payload);
      if (!result.ok) {
        console.error('[启动失败] setWebhook 返回失败:', result.description);
        process.exit(1);
      }
      console.log(`Webhook 已注册: ${payload.url}`);
    } catch (err) {
      console.error('[启动失败] Webhook 注册异常:', err);
      process.exit(1);
    }
  });

  return server;
}

async function startPollingMode() {
  const server = app.listen(PORT, () => {
    console.log(`健康检查地址: http://localhost:${PORT}/health`);
  });

  try {
    // 长轮询前必须删除已注册的 Webhook，否则 getUpdates 会持续 409
    await callApi('deleteWebhook', { drop_pending_updates: false });
    console.log('已清除旧 Webhook，开始长轮询模式');
    startPolling().catch((err) => console.error('[长轮询] 退出异常:', err));
  } catch (err) {
    console.error('[启动失败] 长轮询初始化异常:', err);
    process.exit(1);
  }

  return server;
}

/* ---------- 启动与优雅退出 ---------- */
let server = null;

function handleShutdown(signal) {
  console.log(`收到 ${signal}，正在关闭服务...`);
  polling = false; // 跳出轮询循环
  if (server) {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  } else {
    process.exit(0);
  }
}
process.on('SIGINT', () => handleShutdown('SIGINT'));
process.on('SIGTERM', () => handleShutdown('SIGTERM'));
process.on('unhandledRejection', (err) => console.error('[unhandledRejection]', err));
process.on('uncaughtException', (err) => console.error('[uncaughtException]', err));

(async () => {
  if (!BOT_TOKEN) {
    console.error('[启动失败] 未配置 BOT_TOKEN。');
    process.exit(1);
  }
  server = USE_WEBHOOK ? await startWebhookMode() : await startPollingMode();
  console.log(启动完成，当前模式：${USE_WEBHOOK ? 'Webhook' : '长轮询'}`);
})().catch((err) => {
  console.error('[启动失败]', err);
  process.exit(1);
});
