from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import cv2
import numpy as np
import base64
from model import DeepfakeDetector

app = FastAPI(title="Deepfake Shield API")

# Allow CORS for extension
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

detector = DeepfakeDetector()

@app.websocket("/ws/detect")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("Client connected to WebSocket")
    try:
        while True:
            # Receive frame data (base64 encoded JPEG/PNG string)
            data = await websocket.receive_text()
            
            # Remove data URI scheme prefix if present
            if "," in data:
                data = data.split(",")[1]
                
            try:
                # Decode image
                image_bytes = base64.b64decode(data)
                np_arr = np.frombuffer(image_bytes, np.uint8)
                frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
                
                if frame is not None:
                    # Process frame and get prediction score
                    score = detector.predict(frame)
                    
                    # Send back the confidence score
                    await websocket.send_json({"confidence": float(score)})
                else:
                    await websocket.send_json({"error": "Failed to decode frame"})
                    
            except Exception as e:
                print(f"Error processing frame: {e}")
                await websocket.send_json({"error": "Error processing frame"})
                
    except WebSocketDisconnect:
        print("Client disconnected")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
