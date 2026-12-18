/**
  * Telegram 客服机器人（可直接运行）
  * 底部常驻按钮：KM产品简介 / 联系客服 / VIP体验馆
  *
  * 运行环境：Node.js 18 及以上
  * 启动方式：npm install && npm start
  */
 require('dotenv').config();
 //const express = require('express');
 /* ============================ 基础配置 ============================ */
 const BOT_TOKEN = '9279278876:AAHWUbi8T_sh1WHtRog7qhjZGnzpjA0R9P4';
 const PORT = Number(process.env.PORT || 3000);
 // 默认走长轮询（本地最容易跑通）；部署到有公网 HTTPS 域名后，把 USE_WEBHOOK 改成 true
 const USE_WEBHOOK = process.env.USE_WEBHOOK === 'false';
 const WEBHOOK_URL = (process.env.WEBHOOK_URL || '').replace(/\/+$/, '');
 const WEBHOOK_SECRET = (process.env.WEBHOOK_SECRET || '').trim();
 const API_BASE = `https://api.telegram.org/bot${BOT_TOKEN}`;
 /* ============================ 按钮文案 ============================
    业务需要改名时，只改这几行即可，其余逻辑会自动跟着变。
 ================================================================ */
 const BTN_PRODUCT = 'KM产品简介';
 const BTN_SERVICE = '联系客服';
 const BTN_VIP = 'VIP体验馆';
 const PRODUCT_IMG_URL = 'https://i.postimg.cc/fy3QZwMp/IMG-20261217-172019.png';
 // 点击「联系客服」「VIP体验馆」后跳转的链接
 const SERVICE_URL = process.env.SERVICE_URL || 'https://t.me/your_service_account';
 const VIP_URL = process.env.VIP_URL || 'kmbw1.vip';
 /* ====================== 底部常驻键盘（ReplyKeyboard） ====================== */
 const mainKeyboard = {
   keyboard: [
     [{ text: BTN_PRODUCT }],
     [{ text: BTN_SERVICE }, { text: BTN_VIP }]
   ],
   resize_keyboard: true,      // 按内容自适应按钮大小
   one_time_keyboard: false,   // 点击后不收起，一直显示在输入框上方
   is_persistent: true,
 };
 /* ============================ 文案内容 ============================
    下面三段就是点击按钮后机器人回复的内容，按自己的产品改即可。
 ================================================================ */
 const PRODUCT_TEXT = [
   '<b>📦 KM 产品简介</b>',
   '',
   '· 只需1万开版费',
   '· 定制系统快速搭建，配套技术支持，助力业务起步',
   '· 提供技术 、客服、运营、财务及一系列配套及后期运维独立代理后台',
   '. 在线专线✈ @asdfg12385',
   '',
   '需要详细资料或报价，请点击「' + BTN_SERVICE + '」。',
 ].join('\n');
 const SERVICE_TEXT = [
   '<b>💬 联系客服</b>',
   '人工客服在线时间：09:00 - 22:00',
   '',
   '客服TG:@asdfg12385',
   ].join('\n');
 const VIP_TEXT = [
   '<b>👑 VIP 体验馆</b>',
   '加入 VIP 可享受专属权益与优先服务。',
   '',
   '点击下方按钮进入 VIP 体验馆：',
 ].join('\n');
 /* ============================ Telegram API 封装 ============================ */
 async function callApi(method, payload) {
   try {
     const res = await fetch(`${API_BASE}/${method}`, {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify(payload),
     });
     const data = await res.json();
     if (!data.ok) {
       console.error(`[API] ${method} 调用失败：${data.description || JSON.stringify(data)}`);
     }
     return data;
   } catch (err) {
     console.error(`[API] ${method} 请求异常：${err.message}`);
     return { ok: false };
   }
 }
 function sendMessage(chatId, text, extra = {}) {
   return callApi('sendMessage', {
     chat_id: chatId,
     text,
     parse_mode: 'HTML',
     ...extra,
   });
 }
 // ==========在这里新加 sendPhoto ==========
 function sendPhoto(chatId, photo, extra = {}) {
   return callApi('sendPhoto', {
     chat_id: chatId,
     photo,
     parse_mode: 'HTML',
     ...extra,
   });
 }
 // ========================================
 const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
 /* ============================ 消息处理 ============================ */
 async function handleUpdate(update) {
   const message = update.message || update.edited_message;
   if (!message || !message.text) return;
   const chatId = message.chat.id;
   const text = message.text.trim();
   // 打开菜单
   if (text === '/start' || text === '/menu') {
     return sendMessage(
       chatId,
       '<b>👋 欢迎使用 KM 智能助手</b>\n请点击下方按钮选择你需要的服务：',
       { reply_markup: mainKeyboard }
     );
   }
   // 「KM产品简介」
   if (text === BTN_PRODUCT) {
  return sendPhoto(chatId, PRODUCT_IMG_URL, {
    caption: `<b>📦 KM 产品简介</b>
· 只需1万开版费
· 定制系统快速搭建，配套技术支持，助力业务起步
· 提供技术、客服、运营、财务及一系列配套及后期运维独立代理后台
需要详细资料或报价，请点击「联系客服」。`,
    reply_markup: mainKeyboard
  });
}
   // 「联系客服」：文字说明 + 跳转按钮
  else if (text === BTN_SERVICE) {
     return sendMessage(chatId, SERVICE_TEXT, {
       reply_markup: mainKeyboard
     });
  }
   // 「VIP体验馆」
   else if (text === BTN_VIP) {
  const inlineBtn = {
    inline_keyboard: [
      [{ text: '👉U站演示站', url: VIP_URL }]
    ]
  }
  return sendMessage(chatId, VIP_TEXT, {
    reply_markup: inlineBtn
  });
}
   // 其它输入
   return sendMessage(chatId, '暂不支持该指令，请点击下方按钮 👇', {
     reply_markup: mainKeyboard,
   });
 }
/* ============================ 长轮询模式 ============================ */
let offset = 0;
 let polling = false;
 async function startPolling() {
   if (polling) return;
   polling = true;
   console.log('已启动长轮询模式，正在等待用户消息……');
   while (true) {
     const data = await callApi('getUpdates', {
       offset,
       timeout: 30,
       allowed_updates: ['message'],
     });
     if (data && data.ok && Array.isArray(data.result)) {
       for (const update of data.result) {
         offset = update.update_id + 1;
         try {
           await handleUpdate(update);
         } catch (err) {
           console.error('处理消息出错：', err.message);
         }
       }
     } 
   }
 }
 if(!USE_WEBHOOK){
  startPolling();
}
///* ============================ 启动服务 ============================ */
 //const app = express();
 //app.use(express.json({ limit: '1mb' }));
// app.get('/', (req, res) => res.status(200).send('Telegram bot is running.'));
 //app.get('/health', (req, res) => res.status(200).json({ ok: true }));
 //if (USE_WEBHOOK) {
 //if (!WEBHOOK_URL) {
 //   console.error('[启动失败] USE_WEBHOOK=true 时必须配置 WEBHOOK_URL。');
 //     process.exit(1);
 //  }
 //  const webhookPath = `/webhook/${WEBHOOK_SECRET || 'telegram'}`;
 //  app.post(webhookPath, (req, res) => {
//     // 校验 Telegram 官方请求头，防止别人伪造消息
//    if (WEBHOOK_SECRET && req.get('x-telegram-bot-api-secret-token') !== WEBHOOK_SECRET) {
//       return res.sendStatus(401);
//     }
//     res.sendStatus(200); // 先应答，再异步处理  
 //      handleUpdate(req.body).catch((err) => console.error('处理消息出错：', err.message));
//   });
//   app.listen(PORT, async () => {
//     console.log(`Webhook 服务已监听端口 ${PORT}`);
//     await callApi('setWebhook', {
//       url: `${WEBHOOK_URL}${webhookPath}`,
//       secret_token: WEBHOOK_SECRET || undefined,
//       allowed_updates: ['message'],
//     });
//     console.log(`Webhook 已注册：${WEBHOOK_URL}${webhookPath}`);
//   });
// } else {
//   app.listen(PORT, () => {
//     console.log(`健康检查地址：http://localhost:${PORT}/health`);
//   });
//  if(!USE_WEBHOOK){  
// /* startPolling()*/
// };
// }*/
