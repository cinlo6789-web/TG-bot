require('dotenv').config();
 const express = require('express');
 const app = express();
 const PORT = process.env.PORT || 3000;
 const BOT_TOKEN ="9279278876:AAHWUbi8T_sh1WHtRog7qhjZGnzpjA0R9P4";
 const API_BASE = 'https://api.telegram.org/bot' + BOT_TOKEN;
// 新增：底部按钮键盘
 if (text === '/start') {
  await sendMessage(chatId, "欢迎使用KM商务机器人客服，请点下方按钮选择服务", {
    reply_markup: {
      keyboard: [
        ["产品介绍"],
        ["联系客服"],
        ["vip体验馆"]
      ],
      resize_keyboard: true,
      one_time_keyboard: false
    }
  });
} 
 app.use(express.json({ limit: '1mb' }));
 async function sendMessage(chatId, text, extra = {}) {
   if (!API_BASE) return null;
   try {
     const resp = await fetch(API_BASE+'/sendMessage', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({ chat_id: chatId, text, ...extra })
     });
     const data = await resp.json().catch(() => {});
     if (!resp.ok || !data || data.ok !== true) {
       console.error('sendMessage 失败：', data);
     }
     return data;
   } catch (err) {
     console.error(err)
   }
 }
 async function handleUpdate(update) {
   const message = update && update.message;
   if (!message || typeof message.text !== 'string') return;
   const chatId = message.chat.id;
   const text = message.text.trim();
   if (text === '/start') {
    await sendMessage(chatId, "欢迎使用KM商务机器人客服，请点下方按钮选择服务", {
  reply_markup: mainKeyboard
});
    keyboard: [[{ text: '📦产品介绍' }]],
         resize_keyboard: true,
         one_time_keyboard: false,
       },
     });
     return;
   }
   else if (text === "产品介绍") {
    await sendMessage(chatId, "【产品介绍】\n这里替换成你的产品图文、链接或下单入口。");
} else if (text === "联系客服") {
  await sendMessage(chatId, "【联系客服】\n客服联系方式：____");
} else if (text === "vip体验馆") {
  await sendMessage(chatId, "【vip体验馆】\nVIP体验相关内容放这里。");
}
 app.get('/', (req, res) => res.send('Telegram Bot Webhook 服务运行中'));
 app.get('/healthz', (req, res) => res.json({ ok: true }));
 app.post('/webhook', (req, res) => {
   res.sendStatus(200);
   handleUpdate(req.body).catch(e => console.error('处理消息出错：', e));
 });
 app.listen(PORT, () => {
   console.log(`服务监听端口：${PORT}`);
 });
