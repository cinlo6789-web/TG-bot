require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const app = express();

const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.BOT_TOKEN || '';
const API_BASE = https://api.telegram.org/bot${BOT_TOKEN};
// Webhook 安全密钥，用 openssl rand -hex 32 生成随机字符串
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || '';

// 全局中间件：限制请求体大小，避免恶意大请求攻击
app.use(express.json({ limit: '1mb' }));

// 底部自定义键盘定义
const mainKeyboard = {
  keyboard: [
    [{ text: '📦 产品介绍' }],
    [{ text: '🧑‍💻 联系客服' }, { text: '👑 vip体验馆' }],
  ],
  resize_keyboard: true,
  one_time_keyboard: false,
  is_persistent: true,
};

/**
 * 封装Telegram API调用，统一处理错误返回
 */
async function api(method, payload = {}) {
  if (!API_BASE || !BOT_TOKEN) {
    console.error([${method}] 未配置BOT_TOKEN);
    return null;
  }
  try {
    const resp = await fetch(${API_BASE}/${method}, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!resp.ok) {
      const raw = await resp.text().catch(() => '');
      console.error([${method}] HTTP错误 ${resp.status}: ${raw});
      return null;
    }
    const data = await resp.json().catch(() => null);
    if (!data || !data.ok) {
      console.error([${method}] 接口返回失败:, data?.description || data);
      return null;
    }
    return data.result;
  } catch (err) {
    console.error([${method}] 网络异常:, err.message);
    return null;
  }
}

// 补全sendMessage的完整实现
async function sendMessage(chatId, text, extra = {}) {
  if (!chatId || !text) return null;
  return api('sendMessage', { chat_id: chatId, text, ...extra });
}

async function handleUpdate(update) {
  const message = update?.message;
  if (!message || typeof message.text !== 'string') return;
  const chatId = message.chat.id;
  const text = message.text.trim();

  if (text === '/start') {
    // 修正传参结构，键盘配置正确传入reply_markup
    await sendMessage(chatId, "欢迎使用KM商务机器人客服，请点下方按钮选择服务", {
      reply_markup: mainKeyboard
    });
    return;
  } else if (text.includes("产品介绍")) {
    await sendMessage(chatId, "【产品介绍】\n这里替换成你的产品图文、链接或下单入口。", { reply_markup: mainKeyboard });
  } else if (text.includes("联系客服")) {
    await sendMessage(chatId, "【联系客服】\n客服联系方式：___", { reply_markup: mainKeyboard });
  } else if (text.includes("vip体验馆")) {
    await sendMessage(chatId, "【vip体验馆】\nVIP体验相关内容放这里。", { reply_markup: mainKeyboard });
  }
}

// 健康检查端点
app.get('/', (req, res) => res.send('Telegram Bot Webhook 服务运行中'));
app.get('/healthz', (req, res) => res.json({ ok: true }));

// Webhook核心端点，增加安全校验
app.post('/webhook', async (req, res) => {
  // 校验Telegram发来的密钥，拒绝非法请求
  const reqSecret = req.headers['x-telegram-bot-api-secret-token'];
  if (!WEBHOOK_SECRET || reqSecret !== WEBHOOK_SECRET) {
    return res.sendStatus(403);
  }
  // 先立刻返回200，避免Telegram重试推送
  res.sendStatus(200);
  // 异步处理消息，不阻塞请求响应
  await handleUpdate(req.body).catch(e => console.error('处理消息出错：', e));
});

// 服务启动前先清理旧Webhook，再注册新的Webhook地址
async function bootstrap() {
  if (!BOT_TOKEN || !WEBHOOK_SECRET) {
    console.error('请先配置 BOT_TOKEN 和 WEBHOOK_SECRET 环境变量');
    process.exit(1);
  }
  // 先删除残留的旧Webhook，避免和长轮询冲突
  await api('deleteWebhook', { drop_pending_updates: true });
  // 替换成你自己的公网HTTPS Webhook地址
  const YOUR_WEBHOOK_URL = https://你的域名/webhook;
  await api('setWebhook', {
    url: YOUR_WEBHOOK_URL,
    secret_token: WEBHOOK_SECRET,
    allowed_updates: ['message']
  });
  console.log('Webhook 注册成功');

  app.listen(PORT, () => {
    console.log(服务监听端口：${PORT});
  });
}

bootstrap().catch(err => {
  console.error('服务启动失败:', err);
  process.exit(1);
})
