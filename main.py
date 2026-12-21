import telebot
from telebot.types import (ReplyKeyboardMarkup, KeyboardButton)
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
    bot.send_message(message.chat.id, "✅ 机器人已经上线，长轮询模式正常",reply_markup=markup)
@bot.message_handler(commands=["menu"])
def menu(message):
    # 产品介绍：消息下方只挂 1 个按钮
    kb = InlineKeyboardMarkup()
    kb.add(InlineKeyboardButton("📖 查看产品介绍", callback_data="product_detail"))
    bot.send_message(message.chat.id, "📦 产品介绍菜单", reply_markup=kb)
@bot.message_handler(commands=["help"])
def help(message):
    #消息下方只挂 1 个按钮，点击直接跳转客服账号
    kb = InlineKeyboardMarkup()
    kb.add(InlineKeyboardButton("💬 点击联系客服", url="https://t.me/你的客服账号"))
    bot.send_message(message.chat.id, "📞 联系客服",reply_markup=kb)
@bot.message_handler(commands=["vip"])
def vip(message):
    # VIP体验馆：消息下方只挂 1 个按钮
    kb = InlineKeyboardMarkup()
    kb.add(InlineKeyboardButton("✨ 进入VIP体验馆", callback_data="vip_enter"))
    bot.send_message(message.chat.id, "🏪 VIP体验馆",callback_data="vip_enter"))
    bot.send_message(message.chat.id, "🎫 VIP体验馆",reply_markup=kb) 
 @bot.callback_query_handler(func=lambda call: True)
 def callback_handle(call):
    bot.answer_callback_query(call.id)  # 必须应答，否则按钮一直转圈
    if call.data == "product_detail":
        bot.send_message(call.message.chat.id, "这里是产品详细介绍……")
    elif call.data == "vip_enter":
        bot.send_message(call.message.chat.id,"欢迎来到VIP体验馆……")
if __name__ == "__main__":
     print("👉 长轮询已开启")
     bot.infinity_polling(timeout=10, long_polling_timeout=5)
