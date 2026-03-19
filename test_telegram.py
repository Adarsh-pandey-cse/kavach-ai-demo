import os
import time
from alerts_telegram import send_alert_async

# Test configuration
test_image = "saves/test_shot.jpg"
if not os.path.exists("saves"):
    os.makedirs("saves")

# Create a dummy image if it doesn't exist (using a simple text file renamed for testing if needed, 
# but better to just use a real one if possible. Using touch since we can't easily generate jpeg here without cv2)
with open(test_image, "wb") as f:
    f.write(b"\xFF\xD8\xFF\xE0" + b"\x00" * 20) # Dummy jpeg header

print("--- Testing Telegram Alert Integration ---")
print("1. Sending first alert (should succeed)...")
send_alert_async(
    image_path=test_image,
    event_type="TEST ALERT",
    camera_id="CAM-TEST",
    location="Lab",
    date_str="19-03-2026",
    time_str="18:30:00"
)

print("2. Sending second alert immediately (should be blocked by 5s cooldown)...")
send_alert_async(
    image_path=test_image,
    event_type="TEST ALERT 2",
    camera_id="CAM-TEST",
    location="Lab",
    date_str="19-03-2026",
    time_str="18:30:01"
)

print("3. Waiting 6 seconds...")
time.sleep(6)

print("4. Sending third alert (should succeed)...")
send_alert_async(
    image_path=test_image,
    event_type="TEST ALERT 3",
    camera_id="CAM-TEST",
    location="Lab",
    date_str="19-03-2026",
    time_str="18:30:07"
)

print("\nCheck your Telegram for messages. The terminal should show 'Alert sent successfully' for 1 and 3, and nothing for 2.")
