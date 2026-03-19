import cv2
import numpy as np
import time
import os
import threading
import json
from datetime import datetime
from flask import Flask, Response, jsonify, send_from_directory
from flask_cors import CORS

from detection.detector import Detector
import config
from utils.fps_tracker import FPSTracker
from behavior.loitering import LoiteringDetector
from behavior.conflict_detection import ConflictDetector
from behavior.scoring import ThreatScorer
from behavior.abandoned_object import AbandonedObjectDetector

app = Flask(__name__)
CORS(app)

# Global State for Streaming
class GlobalState:
    def __init__(self):
        self.is_active = False # Tracks if surveillance is running
        self.frame_jpeg = None
        self.metadata = {
            "fps": 0,
            "avg_fps": 0,
            "threats": {},
            "active_alert": None,
            "active_alert_msg": None,
            "new_events": [],
            "last_image": None
        }
        self.lock = threading.Lock()
        self.event_condition = threading.Condition()

state = GlobalState()

from alerts_telegram import send_alert_async

def processing_thread():
    detector = Detector()
    loiter_detector = LoiteringDetector()
    abandon_detector = AbandonedObjectDetector()
    conflict_detector = ConflictDetector()
    scorer = ThreatScorer()
    
    save_dir = "saves"
    if not os.path.exists(save_dir):
        os.makedirs(save_dir)
        
    while True:
        # Wait until surveillance is started
        if not state.is_active:
            time.sleep(0.5)
            continue
            
        print("[Kavach AI] Starting Surveillance Camera...")
        cap = cv2.VideoCapture(config.CAMERA_SOURCE)
        
        prev_time = time.time()
        fps_tracker = FPSTracker(save_dir=save_dir)
        current_alert_state = "NONE"

        while state.is_active:
            ret, frame = cap.read()
            if not ret:
                time.sleep(0.1)
                continue
                
            frame = cv2.resize(frame, (640, 360))
            results = detector.detect(frame)
            boxes = results.boxes
            
            tracked_objects = []
            
            if boxes.id is not None:
                ids = boxes.id.cpu().numpy().astype(int)
                xyxy = boxes.xyxy.cpu().numpy()
                classes = boxes.cls.cpu().numpy().astype(int)
                confidences = boxes.conf.cpu().numpy()

                for i in range(len(ids)):
                    x1, y1, x2, y2 = xyxy[i]
                    obj_id = ids[i]
                    cls = classes[i]
                    
                    tracked_objects.append({
                        "id": obj_id,
                        "class": cls,
                        "bbox": (x1, y1, x2, y2)
                    })

            suspicious_ids = loiter_detector.update(tracked_objects)
            suspicious_bags = abandon_detector.update(tracked_objects)
            conflict_alert = conflict_detector.update(tracked_objects)
            instant_scores, session_scores = scorer.update(
                tracked_objects, suspicious_ids, suspicious_bags, conflict_alert
            )

            current_time = time.time()
            fps = 1 / (current_time - prev_time) if current_time - prev_time > 0 else 0
            prev_time = current_time
            fps_tracker.update(fps)
            
            frame_copy = frame.copy()
            threats_dict = {}
            
            if boxes.id is not None:
                for i in range(len(ids)):
                    x1, y1, x2, y2 = xyxy[i]
                    obj_id = ids[i]
                    cls = classes[i]
                    class_name = results.names[cls]
                    
                    color = (0, 255, 0)
                    level = "LOW"
                    score = 0
                    sess_score = 0
                    
                    if cls == config.PERSON and obj_id in instant_scores:
                        score = instant_scores[obj_id]
                        level = scorer.get_level(score)
                        sess_score = session_scores.get(obj_id, 0)
                        if level == "SUSPICIOUS": color = (0, 165, 255)
                        elif level == "HIGH": color = (0, 0, 255)
                        
                        threats_dict[str(obj_id)] = {
                            "level": level,
                            "score": float(score),
                            "sessionMax": float(sess_score),
                            "bbox": [int(x1), int(y1), int(x2), int(y2)],
                            "label": class_name
                        }
                    elif obj_id in suspicious_bags:
                        color = (0, 0, 255)
                        level = "HIGH"
                        
                        threats_dict[str(obj_id)] = {
                            "level": level,
                            "score": 100.0,
                            "sessionMax": 100.0,
                            "bbox": [int(x1), int(y1), int(x2), int(y2)],
                            "label": "Abandoned Bag"
                        }
                    else:
                        threats_dict[str(obj_id)] = {
                            "level": "NORMAL",
                            "score": 0.0,
                            "sessionMax": 0.0,
                            "bbox": [int(x1), int(y1), int(x2), int(y2)],
                            "label": class_name
                        }

                    cv2.rectangle(frame_copy, (int(x1), int(y1)), (int(x2), int(y2)), color, 2)
                    cv2.putText(frame_copy, f"{class_name} {obj_id}", (int(x1), int(y1)-5), 
                                cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 1)

            # Alerts Logic
            new_alert_state = "NONE"
            alert_msg = ""
            new_events = []
            saved_image_path = None
            
            if conflict_alert:
                new_alert_state = "CONFLICT"
                alert_msg = "Physical conflict detected!"
            elif suspicious_bags:
                new_alert_state = "ABANDONED"
                alert_msg = "Abandoned object detected!"
            
            if new_alert_state != "NONE" and new_alert_state != current_alert_state:
                # Save screenshot formatted for Kavach AI
                now = datetime.now()
                date_str = now.strftime("%Y-%m-%d")
                time_str = now.strftime("%H:%M:%S")
                timestamp = now.strftime("%Y_%m_%d_%H_%M_%S")
                
                filename = f"camera_01_{timestamp}.jpg"
                filepath = os.path.join(save_dir, filename)
                cv2.imwrite(filepath, frame_copy)
                saved_image_path = f"saves/{filename}"
                
                # Send async Telegram alert
                send_alert_async(
                    image_path=filepath,
                    event_type="Possible Fight" if new_alert_state=="CONFLICT" else "Abandoned Object",
                    camera_id="Camera 01",
                    location="Surveillance Zone A",
                    date_str=now.strftime("%d-%m-%Y"),
                    time_str=now.strftime("%H:%M:%S")
                )
                
                event = {
                    "type": new_alert_state.lower(),
                    "message": alert_msg,
                    "timestamp": now.isoformat(),
                    "imageUrl": saved_image_path
                }
                new_events.append(event)
                
            current_alert_state = new_alert_state
            
            # JPEG Encode
            ret, buffer = cv2.imencode('.jpg', frame_copy)
            if ret:
                with state.lock:
                    state.frame_jpeg = buffer.tobytes()
                    
            # Update metadata
            with state.condition_lock if hasattr(state, 'condition_lock') else state.lock:
                state.metadata["fps"] = fps
                state.metadata["avg_fps"] = fps_tracker.get_average_fps()
                state.metadata["threats"] = threats_dict
                state.metadata["active_alert"] = new_alert_state if new_alert_state != "NONE" else None
                state.metadata["active_alert_msg"] = alert_msg
                state.metadata["new_events"] = new_events
                if saved_image_path:
                    state.metadata["last_image"] = saved_image_path
                    
            # Notify SSE listeners
            with state.event_condition:
                state.event_condition.notify_all()
                
            time.sleep(0.01)
            
        # Outer loop logic: clear resources when surveillance is stopped
        print("[Kavach AI] Stopping Surveillance Camera...")
        cap.release()
        with state.lock:
             state.frame_jpeg = None
             state.metadata["threats"] = {}
             state.metadata["fps"] = 0
             state.metadata["avg_fps"] = 0

# Ensure condition variable uses the same lock
state.event_condition = threading.Condition(state.lock)
state.condition_lock = state.lock

@app.route('/video_feed')
def video_feed():
    def generate():
        while True:
            with state.lock:
                frame = state.frame_jpeg
            if frame is not None:
                yield (b'--frame\r\n'
                       b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')
            time.sleep(0.03)
    return Response(generate(), mimetype='multipart/x-mixed-replace; boundary=frame')

@app.route('/stream_data')
def stream_data():
    def generate_events():
        while True:
            with state.event_condition:
                state.event_condition.wait(timeout=1.0)
                # clear new_events after sending to avoid duplicates
                events_copy = list(state.metadata["new_events"])
                meta_copy = dict(state.metadata)
                state.metadata["new_events"] = [] 
                
            yield f"data: {json.dumps(meta_copy)}\n\n"
    return Response(generate_events(), mimetype='text/event-stream')

@app.route('/api/start', methods=['POST'])
def start_surveillance():
    with state.lock:
        if state.is_active:
            return jsonify({"status": "error", "message": "System is already active"}), 400
        state.is_active = True
        state.metadata["active_alert"] = None
        state.metadata["active_alert_msg"] = None
        state.metadata["new_events"] = []
    
    # Notify just in case frontend is waiting for status
    with state.event_condition:
        state.event_condition.notify_all()
        
    return jsonify({"status": "success", "message": "Surveillance system started"})

@app.route('/api/stop', methods=['POST'])
def stop_surveillance():
    with state.lock:
        if not state.is_active:
            return jsonify({"status": "error", "message": "System is already offline"}), 400
        state.is_active = False
        
    # We don't notify here immediately so the thread can shut down cleanly
    # and update the frame_jpeg to None on its own.
    return jsonify({"status": "success", "message": "Surveillance system stopping..."})

@app.route('/api/snapshot', methods=['POST'])
def manual_snapshot():
    with state.lock:
        if not state.is_active or state.frame_jpeg is None:
            return jsonify({"status": "error", "message": "Camera is offline or no frame available"}), 400
        frame_bytes = state.frame_jpeg

    # Save to disk
    now = datetime.now()
    timestamp = now.strftime("%Y_%m_%d_%H_%M_%S")
    filename = f"manual_snapshot_{timestamp}.jpg"
    save_dir = "saves"
    filepath = os.path.join(save_dir, filename)
    
    with open(filepath, 'wb') as f:
        f.write(frame_bytes)
        
    saved_url = f"saves/{filename}"
    
    # Add an event to the stream
    event = {
        "type": "snapshot",
        "message": "Manual Snapshot Captured",
        "timestamp": now.isoformat(),
        "imageUrl": saved_url
    }
    
    with state.condition_lock if hasattr(state, 'condition_lock') else state.lock:
        state.metadata["new_events"].append(event)
        
    with state.event_condition:
        state.event_condition.notify_all()
        
    return jsonify({"status": "success", "imageUrl": saved_url})

@app.route('/api/status', methods=['GET'])
def system_status():
    with state.lock:
        return jsonify({"is_active": state.is_active})

@app.route('/saves/<path:filename>')
def serve_saves(filename):
    return send_from_directory('saves', filename)

if __name__ == '__main__':
    # Start processing thread
    t = threading.Thread(target=processing_thread, daemon=True)
    t.start()
    
    # Start Flask app
    app.run(host='0.0.0.0', port=5000, debug=False, threaded=True)
