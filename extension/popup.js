document.addEventListener('DOMContentLoaded', () => {
    const toggleBtn = document.getElementById('toggleBtn');
    const statusBox = document.getElementById('statusBox');
    const statusText = document.getElementById('statusText');

    toggleBtn.addEventListener('click', () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            chrome.tabs.sendMessage(tabs[0].id, { action: "toggleShield" }, (response) => {
                if (response && response.status === 'active') {
                    statusBox.className = 'status active';
                    statusText.textContent = 'Shield Active';
                    toggleBtn.textContent = 'Disable Shield';
                    toggleBtn.style.background = '#ef4444';
                } else {
                    statusBox.className = 'status inactive';
                    statusText.textContent = 'Disconnected';
                    toggleBtn.textContent = 'Connect Shield';
                    toggleBtn.style.background = '#3b82f6';
                }
            });
        });
    });
});
