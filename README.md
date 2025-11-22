VIBE AI Web Assistant – Chrome Extension

A multi-purpose Chrome extension that summarises content, generates quizzes, and assists with studying across different content types including webpages, YouTube videos, and PDFs.
Built with JavaScript, Chrome Extensions API (Manifest V3), and the Gemini API.


Features-

-Webpage Summarisation

Extracts readable text from any website and generates brief summaries, detailed summaries, or bullet-style summaries.
Quiz Generation
Creates five multiple-choice questions based on the extracted content.

-YouTube Support (Beta stage)

Detects YouTube video pages and uses the video link to generate summaries and quizzes.
PDF Support
Fetches online PDF files, converts them to Base64, and sends them to Gemini for summaries and quiz generation.

-Additional Functionality

Light/Dark theme toggle
Copy-to-clipboard
Gemini API key storage using chrome.storage.sync
Clean and fast popup UI

Technology Stack

JavaScript (ES6)
Chrome Extensions API (Manifest V3)
Gemini 2.0 Flash API
HTML and CSS

-How It Works

#Content Detection

The extension identifies the type of content in the active tab.
If the URL ends with .pdf, the extension enters PDF mode.
If the URL contains a YouTube video identifier, it switches to YouTube mode.
Otherwise, it extracts text from the webpage using the content script.

#Gemini Processing

Depending on the detected content, the extension sends to Gemini:
Webpage text
YouTube link
Base64-encoded PDF data
Gemini returns either a summary or a quiz based on the user’s selection.

-Installation (Development Mode)

Clone the repository.
Open Google Chrome.
Navigate to chrome://extensions/.
Enable Developer Mode.
Click “Load unpacked”.


-Requirements

A valid Gemini API key
Browser with Manifest V3 support


-Known Limitations

YouTube summaries rely on interpreting only the video link and may not always be accurate.
PDFs that require login or restricted access may not load.
Content without readable text cannot be summarised.
Enable Developer Mode.
Click “Load unpacked”.
Select the project folder.
