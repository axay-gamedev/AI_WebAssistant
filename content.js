// Extract text from visible elements
function extractVisibleText(root = document.body) {
    const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT,
        {
            acceptNode(node) {
                if (!node.parentElement) return NodeFilter.FILTER_REJECT;

                const style = window.getComputedStyle(node.parentElement);

                if (
                    style.display === "none" ||
                    style.visibility === "hidden" ||
                    style.opacity === "0"
                ) {
                    return NodeFilter.FILTER_REJECT;
                }

                const trimmed = node.textContent.trim();
                if (trimmed.length < 20) return NodeFilter.FILTER_SKIP; 

                return NodeFilter.FILTER_ACCEPT;
            }
        }
    );

    let text = "";
    let node;

    while (node = walker.nextNode()) {
        text += node.textContent.trim() + "\n";
    }

    return text;
}

// Extract the main article using heuristics
function extractMainContent() {
    const candidates = [
        "article",
        "main",
        "[role=main]",
        ".content",
        ".post",
        ".entry-content",
        ".story-body",
        "#content",
        "#main"
    ];

    for (const selector of candidates) {
        const el = document.querySelector(selector);
        if (el) {
            const text = extractVisibleText(el);
            if (text.length > 200) return text;
        }
    }

    return null;
}

function getArticleText() {
    // 1. Try main content selectors
    const mainContent = extractMainContent();
    if (mainContent) return mainContent;

    // 2. Try all paragraphs
    const paragraphs = Array.from(document.querySelectorAll("p"))
        .map(p => p.innerText.trim())
        .filter(t => t.length > 0);

    if (paragraphs.length > 3) return paragraphs.join("\n");

    // 3. Fallback: visible body text (works on ALL pages)
    return extractVisibleText(document.body);
}

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
    if (req.type === "GET_ARTICLE_TEXT") {
        const text = getArticleText();
        sendResponse({ text });
        return true; // keeps channel open
    }
});
