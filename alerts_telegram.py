import requests
import os
import threading
import time
from dotenv import load_dotenv
import config

# Load environment variables
load_dotenv()

TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
TELEGRAM_CHAT_ID = os.getenv("TELEGRAM_CHAT_ID")

# Cooldown state
last_alert_time = 0
cooldown_lock = threading.Lock()

def send_telegram_alert(image_path, event_type, camera_id, location, date_str, time_str):
    """
    Sends an instant threat alert to Telegram with the annotated screenshot.
    """
    if not TELEGRAM_BOT_TOKEN or not TELEGRAM_CHAT_ID:
        print("[Telegram] Missing Bot Token or Chat ID in environment variables.")
        return

    caption = (
        f"🚨 *KAVACH AI ALERT*\n\n"
        f"Threat Detected: {event_type}\n"
        f"Camera: {camera_id}\n"
        f"Location: {location}\n\n"
        f"Date: {date_str}\n"
        f"Time: {time_str}"
    )

    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendPhoto"
    
    try:
        if not os.path.exists(image_path):
            print(f"[Telegram] Image not found: {image_path}")
            return

        with open(image_path, "rb") as image_file:
            files = {"photo": image_file}
            data = {"chat_id": TELEGRAM_CHAT_ID, "caption": caption, "parse_mode": "Markdown"}
            
            # Send securely
            response = requests.post(url, files=files, data=data, timeout=15)
            
            if response.status_code == 200:
                print("[Telegram] Alert sent successfully!")
            else:
                print(f"[Telegram] Failed to send alert ({response.status_code}): {response.text}")
    except Exception as e:
        print(f"[Telegram] Error sending alert: {e}")

def send_alert_async(image_path, event_type, camera_id, location, date_str, time_str):
    """
    Wrapper to send the alert in a separate background thread with cooldown protection.
    """
    global last_alert_time
    
    current_time = time.time()
    cooldown = getattr(config, 'ALERT_COOLDOWN', 5)

    with cooldown_lock:
        if current_time - last_alert_time < cooldown:
            # Still in cooldown, skip this alert
            return
        last_alert_time = current_time

    thread = threading.Thread(
        target=send_telegram_alert,
        args=(image_path, event_type, camera_id, location, date_str, time_str)
    )
    thread.start()
