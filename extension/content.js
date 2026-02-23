let isShieldActive = false;
let ws = null;
let currentVideo = null;
let captureInterval = null;
let overlay = null;
let scoreElement = null;

const BACKEND_URL = "ws://localhost:8000/ws/detect";

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "toggleShield") {
        if (isShieldActive) {
            stopShield();
        } else {
            startShield();
        }
        sendResponse({ status: isShieldActive ? 'active' : 'inactive' });
    }
    return true;
});

function createOverlay() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.id = 'deepfake-shield-overlay';

    const header = document.createElement('div');
    header.className = 'dfs-header';
    header.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
    <span>AI Analysis</span>
  `;

    const scoreContainer = document.createElement('div');
    scoreContainer.className = 'dfs-score-container';

    scoreElement = document.createElement('div');
    scoreElement.className = 'dfs-score real';
    scoreElement.textContent = 'Authentic';

    const probElement = document.createElement('div');
    probElement.className = 'dfs-prob';
    probElement.id = 'dfs-prob-text';
    probElement.textContent = '0% Fake Probability';

    const barTrack = document.createElement('div');
    barTrack.className = 'dfs-bar-track';

    const barFill = document.createElement('div');
    barFill.className = 'dfs-bar-fill';
    barFill.id = 'dfs-bar-fill';
    barTrack.appendChild(barFill);

    scoreContainer.appendChild(scoreElement);
    scoreContainer.appendChild(probElement);
    scoreContainer.appendChild(barTrack);

    overlay.appendChild(header);
    overlay.appendChild(scoreContainer);
    document.body.appendChild(overlay);
}

function removeOverlay() {
    if (overlay) {
        overlay.remove();
        overlay = null;
        scoreElement = null;
    }
}

function updateScore(confidence) {
    if (!scoreElement) return;

    const fakeProb = Math.round(confidence * 100);
    const probText = document.getElementById('dfs-prob-text');
    const barFill = document.getElementById('dfs-bar-fill');

    probText.textContent = `${fakeProb}% Fake Probability`;
    barFill.style.width = `${fakeProb}%`;

    if (confidence > 0.6) {
        scoreElement.textContent = 'Deepfake Detected';
        scoreElement.className = 'dfs-score fake';
        barFill.style.background = '#ef4444';
    } else if (confidence > 0.3) {
        scoreElement.textContent = 'Suspicious';
        scoreElement.className = 'dfs-score sus';
        barFill.style.background = '#eab308';
    } else {
        scoreElement.textContent = 'Authentic';
        scoreElement.className = 'dfs-score real';
        barFill.style.background = '#22c55e';
    }
}

function findVideoElement() {
    const videos = Array.from(document.querySelectorAll('video'));
    let largestVideo = null;
    let maxArea = 0;

    videos.forEach(v => {
        if (v.readyState >= 2 && !v.paused) {
            const rect = v.getBoundingClientRect();
            const area = rect.width * rect.height;
            if (area > maxArea) {
                maxArea = area;
                largestVideo = v;
            }
        }
    });

    return largestVideo;
}

function startShield() {
    isShieldActive = true;
    createOverlay();

    ws = new WebSocket(BACKEND_URL);

    ws.onopen = () => {
        console.log("[Deepfake Shield] Connected to backend.");
        scoreElement.textContent = 'Analyzing...';
    };

    ws.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            if (data.confidence !== undefined) {
                updateScore(data.confidence);
            }
        } catch (e) {
            console.error("[Deepfake Shield] Error parsing message:", e);
        }
    };

    ws.onerror = (error) => {
        console.error("[Deepfake Shield] WebSocket Error:", error);
        if (scoreElement) scoreElement.textContent = 'Server Disconnected';
    };

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    captureInterval = setInterval(() => {
        if (!currentVideo || currentVideo.paused || currentVideo.ended) {
            currentVideo = findVideoElement();
        }

        if (currentVideo && ws && ws.readyState === WebSocket.OPEN) {
            canvas.width = currentVideo.videoWidth;
            canvas.height = currentVideo.videoHeight;
            if (canvas.width > 0 && canvas.height > 0) {
                ctx.drawImage(currentVideo, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
                ws.send(dataUrl);
            }
        }
    }, 200); // 5 FPS
}

function stopShield() {
    isShieldActive = false;
    removeOverlay();
    if (captureInterval) {
        clearInterval(captureInterval);
        captureInterval = null;
    }
    if (ws) {
        ws.close();
        ws = null;
    }
}
