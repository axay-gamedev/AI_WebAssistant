
const body = document.body;
const toggle = document.getElementById("themeToggle");

const saved = localStorage.getItem("theme") || "light";
body.classList.add(saved);

toggle.addEventListener("click", () => {
    const newTheme = body.classList.contains("light") ? "dark" : "light";
    body.classList.remove("light", "dark");
    body.classList.add(newTheme);
    localStorage.setItem("theme", newTheme);
});


async function callGemini(apiKey, userPrompt) {
    try {
        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: userPrompt }] }]
                })
            }
        );

        const data = await response.json();
        console.log("GEMINI RAW RESPONSE:", data);

        if (data.error) return "Gemini API Error: " + data.error.message;

        return data.candidates?.[0]?.content?.parts?.[0]?.text
            || "Gemini returned no summary.";
    } catch (err) {
        return "Network/Fetch Error: " + err.message;
    }
}


document.getElementById('summarise').addEventListener('click', () => {
    const result = document.getElementById('result');
    result.textContent = "Extracting text...";

    chrome.tabs.query({ active: true, currentWindow: true }, async ([tab]) => {
        const url = tab.url;
    

if (url.endsWith(".pdf")) {
    result.textContent = "Reading PDF with Gemini...";

    chrome.storage.sync.get(["geminiApiKey"], async ({ geminiApiKey }) => {
        if (!geminiApiKey) {
            result.textContent = "No Gemini API key found.";
            return;
        }

        const type = document.getElementById("summary-type").value;

        const summary = await summarizePdfWithGemini(geminiApiKey, url, type);

        result.textContent = summary;
    });

    return;
}


        
        const ytMatch = url.match(/v=([a-zA-Z0-9_-]+)/);

        if (ytMatch) {
            const videoLink = tab.url;
            result.textContent = "YouTube video detected. Sending link to Gemini...";

            chrome.storage.sync.get(["geminiApiKey"], async ({ geminiApiKey }) => {
                if (!geminiApiKey) {
                    result.textContent = "No Gemini API key found.";
                    return;
                }

                const type = document.getElementById("summary-type")?.value || "brief";

                let prompt = "";

                if (type === "brief") {
                    prompt = `Summarise this YouTube video briefly:\n${videoLink}`;
                } else if (type === "detailed") {
                    prompt = `Give a detailed summary of this YouTube video:\n${videoLink}`;
                } else if (type === "bullet") {
                    prompt = `Summarise this YouTube video into bullet points:\n${videoLink}`;
                }

                const summary = await callGemini(geminiApiKey, prompt);
                result.textContent = summary;
            });

            return; 
        }

        chrome.tabs.sendMessage(tab.id, { type: "GET_ARTICLE_TEXT" }, async (response) => {
            if (chrome.runtime.lastError && !response) {
                result.textContent = "Content script not injected.";
                return;
            }

            const text = response?.text;
            if (!text || text.trim().length === 0) {
                result.textContent = "No article text found.";
                return;
            }

            result.textContent = "Summarising with Gemini...";

            chrome.storage.sync.get(["geminiApiKey"], async ({ geminiApiKey }) => {
                const type = document.getElementById("summary-type").value;

                const prompt = {
                    brief: `Give a brief summary:\n${text}`,
                    detailed: `Give a detailed summary:\n${text}`,
                    bullet: `Summarise into bullet points:\n${text}`
                }[type];

                const summary = await callGemini(geminiApiKey, prompt);
                result.textContent = summary;
            });
        });
    });
});

document.getElementById("Copy").addEventListener("click", () => {
    const text = document.getElementById("result").textContent;
    navigator.clipboard.writeText(text);
});

document.getElementById('quiz').addEventListener('click', () => {
    const result = document.getElementById('result');
    result.textContent = "Extracting text...";

    chrome.tabs.query({ active: true, currentWindow: true }, async ([tab]) => {
        const url = tab.url;
       // PDF detection for quiz
if (url.endsWith(".pdf")) {
    result.textContent = "Reading PDF to generate quiz...";

    chrome.storage.sync.get(["geminiApiKey"], async ({ geminiApiKey }) => {
        if (!geminiApiKey) {
            result.textContent = "No Gemini API key found.";
            return;
        }

        const quiz = await generatePdfQuizWithGemini(geminiApiKey, url);
        result.textContent = quiz;
    });

    return;
}


        const ytMatch = url.match(/v=([a-zA-Z0-9_-]+)/);

        if (ytMatch) {
            const videoLink = tab.url;

            result.textContent = "YouTube detected. Generating quiz...";

            chrome.storage.sync.get(["geminiApiKey"], async ({ geminiApiKey }) => {
                if (!geminiApiKey) {
                    result.textContent = "No Gemini API key found.";
                    return;
                }

                const prompt = `
Generate 5 MCQ questions (with answers) based ONLY on this YouTube video:
${videoLink}

FORMAT EXACTLY LIKE THIS:
1. Question?
A) option
B) option
C) option
D) option
Answer: A

2. Question?
A) option
B) option
C) option
D) option
Answer: C

Do NOT include anything else.
`;

                const quiz = await callGemini(geminiApiKey, prompt);
                result.textContent = quiz;
            });

            return; 
        }

        chrome.tabs.sendMessage(tab.id, { type: "GET_ARTICLE_TEXT" }, async (response) => {
            if (chrome.runtime.lastError && !response) {
                result.textContent = "Content script not injected.";
                return;
            }

            const text = response?.text;
            if (!text || text.trim().length === 0) {
                result.textContent = "No article text found.";
                return;
            }

            result.textContent = "Generating quiz with Gemini...";

            chrome.storage.sync.get(["geminiApiKey"], async ({ geminiApiKey }) => {
                const prompt = `
Create 5 MCQs based on this text:

${text}

FORMAT EXACTLY LIKE THIS:
1. Question?
A) option
B) option
C) option
D) option
Answer: A

2. Question?
A) option
B) option
C) option
D) option
Answer: C

Do NOT include anything else.
`;

                const quiz = await callGemini(geminiApiKey, prompt);
                result.textContent = quiz;
            });
        });
    });
});
async function extractPdfText(pdfUrl) {
    return new Promise(async (resolve, reject) => {
        try {
            // Load PDF.js
            await import(chrome.runtime.getURL("pdf/pdf.js"));

            pdfjsLib.GlobalWorkerOptions.workerSrc =
                chrome.runtime.getURL("pdf/pdf.worker.js");

            const loadingTask = pdfjsLib.getDocument(pdfUrl);
            const pdf = await loadingTask.promise;

            let fullText = "";

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const content = await page.getTextContent();

                const strings = content.items.map(item => item.str);
                fullText += strings.join(" ") + "\n\n";
            }

            resolve(fullText);
        } catch (err) {
            reject(err);
        }
    });
}
async function summarizePdfWithGemini(apiKey, pdfUrl, summaryType) {
    try {
        // Fetch PDF as blob
        const pdfResponse = await fetch(pdfUrl);
        const pdfBlob = await pdfResponse.blob();

        // Convert blob to Base64
        const reader = new FileReader();
        const base64Data = await new Promise((resolve) => {
            reader.onloadend = () => resolve(reader.result.split(",")[1]);
            reader.readAsDataURL(pdfBlob);
        });

        // Gemini PDF request
        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    inlineData: {
                                        mimeType: "application/pdf",
                                        data: base64Data
                                    }
                                },
                                {
                                    text:
                                        summaryType === "brief"
                                            ? "Summarize this PDF briefly."
                                            : summaryType === "bullet"
                                            ? "Summarize this PDF into bullet points."
                                            : "Give a detailed summary of this PDF."
                                }
                            ]
                        }
                    ]
                })
            }
        );

        const data = await response.json();
        console.log("GEMINI PDF RESPONSE:", data);

        return (
            data.candidates?.[0]?.content?.parts?.[0]?.text ||
            "Could not extract PDF text."
        );
    } catch (err) {
        return "PDF Error: " + err.message;
    }
}
async function generatePdfQuizWithGemini(apiKey, pdfUrl) {
    try {
        // Fetch PDF as blob
        const pdfResponse = await fetch(pdfUrl);
        const pdfBlob = await pdfResponse.blob();

        // Convert blob to Base64
        const reader = new FileReader();
        const base64Data = await new Promise((resolve) => {
            reader.onloadend = () => resolve(reader.result.split(",")[1]);
            reader.readAsDataURL(pdfBlob);
        });

        // Gemini PDF Quiz Request
        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    inlineData: {
                                        mimeType: "application/pdf",
                                        data: base64Data
                                    }
                                },
                                {
                                    text: `
You are an exam generator.

Create 5 multiple-choice questions (MCQs) based ONLY on the content inside this PDF.

FORMAT EXACTLY LIKE THIS:

1. Question?
A) option
B) option
C) option
D) option
Answer: A

2. Question?
A) option
B) option
C) option
D) option
Answer: C

Do NOT include any explanations. Do NOT add anything else.
                                        `
                                }
                            ]
                        }
                    ]
                })
            }
        );

        const data = await response.json();
        console.log("GEMINI PDF QUIZ RESPONSE:", data);

        return (
            data.candidates?.[0]?.content?.parts?.[0]?.text ||
            "Could not generate quiz from PDF."
        );
    } catch (err) {
        return "PDF Quiz Error: " + err.message;
    }
}
