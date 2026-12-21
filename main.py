import telebot
 import os
 BOT_TOKEN = os.getenv("BOT_TOKEN")
 bot = telebot.TeleBot(BOT_TOKEN)
 bot.delete_webhook(drop_pending_updates=True)
 @bot.message_handler(commands=["start"])
 def start(message):
     bot.send_message(message.chat.id, "✅ 机器人已经上线，长轮询模式正常")
 if __name__ == "__main__":
     print("👉 长轮询已开启")
     bot.infinity_polling(timeout=10, long_polling_timeout=5)
