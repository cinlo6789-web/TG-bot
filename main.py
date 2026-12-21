import telebot
from telebot.types import ReplyKeyboardMarkup, KeyboardButton
import os
BOT_TOKEN = os.getenv("BOT_TOKEN")
bot = telebot.TeleBot(BOT_TOKEN)
bot.delete_webhook(drop_pending_updates=True)
@bot.message_handler(commands=["start"])
def start(message):
# 构造键盘按钮
    markup = ReplyKeyboardMarkup(resize_keyboard=True)
    btn1 = KeyboardButton("/menu")
    btn2 = KeyboardButton("/help")
    btn3 = KeyboardButton("/vip")
    markup.add(btn1, btn2, btn3)
    bot.send_message(message.chat.id, "✅ 机器人已经上线，长轮询模式正常")
@bot.message_handler(commands=["menu"])
def menu(message):
    bot.send_message(message.chat.id, "📦 产品介绍菜单")
@bot.message_handler(commands=["help"])
def help(message):
    bot.send_message(message.chat.id, "📞 联系客服")
@bot.message_handler(commands=["vip"])
def vip(message):
    bot.send_message(message.chat.id, "🎫 VIP体验馆")    
if __name__ == "__main__":
     print("👉 长轮询已开启")
     bot.infinity_polling(timeout=10, long_polling_timeout=5)
