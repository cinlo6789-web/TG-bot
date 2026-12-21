const TelegramBot = require('node-telegram-bot-api');
 // 填入你这个新机器人的TOKEN
 const BOT_TOKEN = "这里粘贴你的token";
 const bot = new TelegramBot(BOT_TOKEN, { polling: true });
 console.log("👉 机器人长轮询已启动！");
 bot.onText(/\/start/, async (msg) => {
   const chatId = msg.chat.id;
   const inlineKeyboard = {
     reply_markup: {
       inline_keyboard: [
         [
           { text: "📦产品介绍", callback_data: "product" },
           { text: "📞联系客服", callback_data: "contact" },
           { text: "vip体验馆", callback_data: "vip" }
         ]
       ]
     }
   };
   await bot.sendMessage(chatId, "欢迎，请选择下面功能", inlineKeyboard);
 });
 bot.onText(/\/menu/, async (msg) => {
   const chatId = msg.chat.id;
   await bot.sendMessage(chatId, "查看包网简介");
 });
 bot.onText(/\/help/, async (msg) => {
   const chatId = msg.chat.id;
   await bot.sendMessage(chatId, "📞客服：https://t.me/asdfg12385");
 });
 bot.onText(/\/vip/, async (msg) => {
   const chatId = msg.chat.id;
   await bot.sendMessage(chatId, "✨VIP体验馆");
 });
 bot.on("callback_query", async (query) => {
   const chatId = query.message.chat.id;
   const action = query.data;
   if (action === "product") {
     await bot.sendMessage(chatId, "📦产品介绍内容");
   } else if (action === "contact") {
     await bot.sendMessage(chatId, "📞客服链接：https://t.me/asdfg12385");
   } else if (action === "vip") {
     await bot.sendMessage(chatId, "✨VIP体验馆内容");
   }
   await bot.answerCallbackQuery(query.id);
 });
 bot.on("polling_error", (err) => {
   console.log("轮询错误：", err.message);
 });
