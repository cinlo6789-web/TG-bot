const { Telegraf } = require('telegraf');
 const express = require('express');
 const app = express();
 const BOT_TOKEN = process.env.BOT_TOKEN;
 const bot = new Telegraf(BOT_TOKEN);
 const PORT = process.env.PORT || 3000;
 bot.start(ctx => {
   ctx.reply('✅ 机器人部署成功！');
 });
 bot.command('ping', ctx => {
   ctx.reply('pong');
 });
 app.use(express.json());
 app.use(bot.webhookCallback('/webhook'));
 app.get('/', (req, res) => {
   res.send('Bot running');
 });
 app.listen(PORT, () => {
   console.log(`Server listen on ${PORT}`);
