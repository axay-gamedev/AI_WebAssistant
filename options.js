document.getElementById("save").addEventListener("click", () => {
    const key = document.getElementById("apiKey").value;

    if (!key.trim()) {
        document.getElementById("status").textContent = "Please enter a valid API key.";
        return;
    }

    chrome.storage.sync.set({ geminiApiKey: key }, () => {
        document.getElementById("status").textContent = "API Key saved! Closing...";

        
        setTimeout(() => {
            window.close();
        }, 800);
    });
});

chrome.storage.sync.get(["geminiApiKey"], (result) => {
    if (result.geminiApiKey) {
        document.getElementById("apiKey").value = result.geminiApiKey;
    }
});
