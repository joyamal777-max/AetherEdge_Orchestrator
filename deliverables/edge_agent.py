
import time
import random
import requests
import json
import psutil
import jwt

# Configuration
CLOUD_URL = "http://localhost:3000/api"
DEVICE_ID = f"edge-{random.randint(1000, 9999)}"
MODEL_VERSION = "1.0.0"

class EdgeAgent:
    def __init__(self):
        self.battery = 100.0
        self.status = "online"
        
    def get_metrics(self):
        return {
            "cpu": psutil.cpu_percent(),
            "ram": psutil.virtual_memory().percent,
            "battery": self.battery,
            "latency": random.randint(10, 50)
        }

    def report_health(self):
        payload = {
            "id": DEVICE_ID,
            "name": f"Python Edge Agent {DEVICE_ID}",
            "type": "edge",
            "status": self.status,
            "metrics": self.get_metrics(),
            "modelVersion": MODEL_VERSION,
            "location": "Mobile Unit"
        }
        try:
            requests.post(f"{CLOUD_URL}/nodes/report", json=payload)
            print(f"[{time.ctime()}] Health reported successfully.")
        except Exception as e:
            print(f"Error reporting health: {e}")

    def run_inference(self, task_data):
        print(f"Running inference on task: {task_data['id']}")
        # Simulate compute
        time.sleep(random.uniform(0.1, 0.5))
        self.battery -= 0.5
        return {"status": "success", "result": "Object detected: person (0.98)"}

    def start(self):
        print(f"Edge Agent {DEVICE_ID} started.")
        while True:
            self.report_health()
            time.sleep(5)

if __name__ == "__main__":
    agent = EdgeAgent()
    agent.start()
