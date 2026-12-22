import os
import telebot
from telebot.types import (
InlineKeyboardButton,
InlineKeyboardMarkup,
KeyboardButton,
ReplyKeyboardMarkup,
)

BOT_TOKEN = os.getenv("BOT_TOKEN")
if not BOT_TOKEN:
    raise RuntimeError("请先设置环境变量 BOT_TOKEN")
    
bot = telebot.TeleBot(BOT_TOKEN)
bot.delete_webhook(drop_pending_updates=True)


@bot.message_handler(commands=["start"])
def start(message):
    markup = ReplyKeyboardMarkup(resize_keyboard=True)
    btn1 = KeyboardButton("请点击左下角「三」")
    btn2 = KeyboardButton("/help")
    btn3 = KeyboardButton("/vip")  
    markup.add(btn1, btn2, btn3)
    bot.send_message(
        message.chat.id, 
        "✅ 机器人已经上线，长轮询模式正常",
        reply_markup=markup,
    )


@bot.message_handler(commands=["menu"])
def menu(message):
    kb = InlineKeyboardMarkup()
    kb.add(InlineKeyboardButton("📖 查看产品介绍", url="http://t.me/rb11226"))
    bot.send_message(message.chat.id, "📦 产品介绍菜单", reply_markup=kb)


@bot.message_handler(commands=["help"])
def help(message):
    kb = InlineKeyboardMarkup()
    kb.add(
        InlineKeyboardButton(
            "💬 点击联系客服",
            url="https://t.me/asdfg12385"
        )
    )
    bot.send_message(message.chat.id, "📞 联系客服",reply_markup=kb)


@bot.message_handler(commands=["vip"])
def vip(message):
    #初始化内联键盘 markup
    kb = InlineKeyboardMarkup()
    #添加第一个跳转按钮：综合演示站
    kb.add(InlineKeyboardButton("综合演示站",url="http://h5.kmbw.vip"))
    #添加第二个跳转按钮：专属演示站
    kb.add(InlineKeyboardButton("专属演示站",url="http://h5.kmbw1.vip“））
    #向触发函数的用户发送带自定义键盘的消息                            
    bot.send_message(message.chat.id, "🏪 VIP体验馆",reply_markup=kb) 


@bot.callback_query_handler(func=lambda call: True)
def callback(call):
    # 必须应答，否则按钮一直转圈
    bot.answer_callback_query(call.id)
     
    if call.data == "product_detail":
        bot.send_message(call.message.chat.id, "这里是产品详细介绍……")
    elif call.data == "vip_enter":
        bot.send_message(call.message.chat.id,"欢迎来到VIP体验馆……")


if __name__ == "__main__":
        bot.infinity_polling()    
