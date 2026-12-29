# AI-Chatbot

A Gemini-powered chatbot web app with a clean, responsive chat interface. Built with vanilla HTML, CSS, and JavaScript on the frontend, and a small PHP backend that proxies requests to the Google Gemini API — so your API key never gets exposed to the browser.

## Features

- 💬 Real-time chat UI with a typing animation for bot responses
- 🌓 Dark / light theme toggle (saved in `localStorage`)
- 📎 File & image attachments (sent to Gemini as inline data)
- ⏹️ Stop-response button to cancel an in-progress reply
- 🗑️ One-click "delete all chats" to reset the conversation
- 💡 Clickable suggestion prompts to get started quickly
- 📱 Responsive layout with mobile-friendly controls
- 🔁 Automatic retry on temporary Gemini `503` errors

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | HTML, CSS, JavaScript |
| Backend  | PHP (`api.php`) |
| AI API   | Google Gemini API |

## How It Works

1. The browser sends your message (and chat history) to `api.php`.
2. `api.php` reads your Gemini API key from `config.php` and forwards the request to the Gemini API via cURL, retrying automatically if Gemini briefly returns a `503`.
3. The response is sent back to the frontend, where it's cleaned up (stripping Markdown bold/headers) and displayed with a word-by-word typing effect.

Keeping the API key in `config.php` on the server means it's never visible in the browser or committed to the repo.

## Project Structure

```
AI-Chatbot/
├── index.html      # Chat UI markup
├── style.css       # Styling, theming, responsive layout
├── script.js       # Chat logic, file uploads, theme toggle
├── api.php         # Backend proxy to the Gemini API
├── config.php      # Your API key (not committed — see setup below)
└── img/            # Avatar and preview images
```

## Getting Started

### Prerequisites

- A local or remote PHP environment (PHP 7.4+ recommended)
- A [Google Gemini API key](https://ai.google.dev/)

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/Ginger2-code/AI-Chatbot.git
   cd AI-Chatbot
   ```

2. Create a `config.php` file in the project root with your API key:
   ```php
   <?php
   return [
       'API_KEY' => 'YOUR_GEMINI_API_KEY',
   ];
   ```
   This file is already listed in `.gitignore`, so it won't be committed.

3. Start a local PHP server from the project folder:
   ```bash
   php -S localhost:8000
   ```

4. Open your browser and go to:
   ```
   http://localhost:8000
   ```

## Usage

- Type a message and press **Enter** or tap the send button.
- Click the paperclip icon to attach an image or document to your message.
- Use the stop icon to cancel a response that's still generating.
- Toggle the sun/moon icon to switch between light and dark themes.
- Use the trash icon to clear the conversation and start fresh.

## Security Note

Never commit `config.php` or your real API key to a public repository. Rotate your key immediately if it's ever exposed.

## License

No license has been specified for this project yet.
