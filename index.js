const express = require('express');
 const app = express();
 const BOT_TOKEN = process.env.BOT_TOKEN;
 const TELEGRAM_API = `https://api.telegram.org/bot${BOT_TOKEN}`;
 app.use(express.json());
 app.post('/webhook', async (req, res) => {
   res.sendStatus(200);
   const update = req.body;
   if (!update.message) return;
   const chatId = update.message.chat.id;
   const text = update.message.text;
   if (text === '/ping') {
     await fetch(`${TELEGRAM_API}/sendMessage`, {
       method: "POST",
       headers: {"Content-Type":"application/json"},
       body: JSON.stringify({
         chat_id: chatId,
       text: 'pong ✅ 连通正常'
     })
   })
  })
  if (text === '/start') {
    await fetch(`${TELEGRAM_API}/sendMessage`, {
       method: "POST",
       headers: {"Content-Type":"application/json"},
       body: JSON.stringify({
         chat_id: chatId,
       text: '您好，欢迎咨询！点击下方【📦产品介绍】查看产品',
       reply_markup: {
         keyboard: [
           [{ "text": "📦产品介绍"}]
         ],
         resize_keyboard: true
       }
     })
   })
  if (text === '📦产品介绍') {
  await fetch(`${TELEGRAM_API}/sendPhoto`, {
    method: "POST",
    headers: {
     "Content-Type":"application/json"},
    body: JSON.stringify({
      chat_id: chatId,
      photo: "在这里放你的图片直链",
      caption: "产品详情"
    })
  })
}
 });
 const PORT = process.env.PORT || 10000;
 app.listen(PORT, () => {
   console.log(`Server listen on ${PORT}`);
 });
