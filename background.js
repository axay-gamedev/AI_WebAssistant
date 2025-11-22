chrome.runtime.onInstalled.addListener(() => {

    chrome.storage.sync.get(["geminiApiKey"], (result) => {

        // If no key saved, open options page
        if (!result.geminiApiKey) {
            chrome.tabs.create({ url: "options.html" });
        }

    });

});
