const express = require('express');
 const app = express();
 const BOT_TOKEN = process.env.BOT_TOKEN;
 const TELEGRAM_API = `https://api.telegram.org/bot${BOT_TOKEN}`;
 app.use(express.json());
 app.post('/webhook', async (req, res) => {
   const update = req.body;
   if (!update.message) return res.sendStatus(200);
   const text = update.message.text;
   const chatId = update.message.chat.id;
   if (text === '/start') {
     await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
       method: "POST",
       headers: {
         "Content-Type": "application/json"
       },
       body: JSON.stringify({
         chat_id: chatId,
         text: '您好，欢迎咨询！点击下方【📦产品介绍】查看产品',
         reply_markup: {
           keyboard: [
             [{"text":"📦产品介绍"}]
           ],
           resize_keyboard: true
         }
       })
     });
   }
   if (text === '📦产品介绍') {
     await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
       method: "POST",
       headers: {
         "Content-Type": "application/json"
       },
       body: JSON.stringify({
         chat_id: chatId,
         photo: "在这里放你的图片直链",
         caption: "产品详情"
       })
     });
   }
   res.sendStatus(200);
 });
 await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
 app.listen(PORT, () => {
   console.log(`Server listen on ${PORT}`);
 });
