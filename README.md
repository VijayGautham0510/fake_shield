# Deepfake Shield

Real-time deepfake detection shield for your browser video calls. The project consists of a Python FastAPI backend that processes video frames using an AI model, and a Chrome Browser Extension that intercepts `<video>` elements to extract frames and render a sleek UI overlay with a live confidence score.

## Architecture

1. **Backend (`/backend`)**: A fast Python WebSocket server powered by FastAPI and OpenCV/PyTorch to analyze frames and return a confidence score.
2. **Extension (`/extension`)**: A Chrome Manifest V3 extension containing the UI overlay, popup dashboard, and content scripts for real-time frame capturing via Canvas API.

## Installation & Setup

### 1. Start the Backend
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python main.py
```
The server will now listen for WebSocket connections on `ws://localhost:8000/ws/detect`.

### 2. Load the Extension
1. Open Google Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** in the top right corner.
3. Click **Load unpacked** and select the `extension` folder from this repository.

## Usage
1. Open any page with a `<video>` element playing (e.g., YouTube or Google Meet).
2. Click the **Deepfake Shield** icon in your Chrome extensions toolbar.
3. Click **Connect Shield**.
4. The UI overlay will instantly appear on the webpage and display the real-time fake probability!

## Disclaimer
Note: The current `model.py` uses Haar Cascades face detection and a simulated dummy heuristic score generator for immediate real-time testing and performance baselining without needing a large model download. You can replace the prediction logic in `model.py` with your preferred pre-trained deepfake detection model (like MesoNet or EfficientNet weights).
