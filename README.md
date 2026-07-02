# Work Assistant - Node.js example app

This is a chat-based AI work assistant built with the [OpenAI API](https://platform.openai.com/docs/quickstart), specialized
for sales, marketing, and real estate work: drafting emails, listing descriptions, marketing copy, outreach
scripts, and more. It uses the [Next.js](https://nextjs.org/) framework with [React](https://reactjs.org/).

## Setup

1. If you don't have Node.js installed, [install it from here](https://nodejs.org/en/)

2. Clone this repository

3. Navigate into the project directory

   ```bash
   $ cd openai-quickstart-node
   ```

4. Install the requirements

   ```bash
   $ npm install
   ```

5. Make a copy of the example environment variables file

   On Linux systems:
   ```bash
   $ cp .env.example .env
   ```
   On Windows:
   ```powershell
   $ copy .env.example .env
   ```
6. Add your [API key](https://platform.openai.com/api-keys) to the newly created `.env` file

7. Run the app

   ```bash
   $ npm run dev
   ```

You should now be able to access the app at [http://localhost:3000](http://localhost:3000) and chat with your
work assistant.

## What it does

The assistant (`pages/api/chat.js`) is a `gpt-4o-mini`-backed chat endpoint with a system prompt tuned for
sales, marketing, and real estate work. The UI (`pages/index.js`) is a simple chat window with a few starter
suggestions. It's stateless between page loads — conversation history lives only in the browser tab.

## Personalizing it with your job context

To get more tailored answers (your role, company, market, tone, current listings), copy
`assistant.profile.example.json` to `assistant.profile.json` and fill in your own details:

```bash
$ cp assistant.profile.example.json assistant.profile.json
```

`assistant.profile.json` is listed in `.gitignore`, so it's never committed or pushed — it only lives on
your machine and gets read server-side into the system prompt.

**Never put passwords, login credentials, or API keys in this file (or anywhere else in the repo).** It's
for job context only. Anything committed to a git repo can end up in its history and be visible to anyone
with access, even after being "deleted." The OpenAI API key belongs in `.env` (also git-ignored) — nowhere
else.

## Possible next steps

- **Gmail / Google Drive integration**: to let the assistant read your email or documents directly, the
  correct approach is OAuth — you'd set up a Google Cloud project, add OAuth credentials, and let the app
  redirect you to Google's own sign-in page to authorize scoped access. The app then gets a token, never
  your password. This isn't wired up yet since it requires credentials only you can provision.
- **Streaming responses** for a more responsive chat feel.
- **Persistent conversation history** (e.g. a database) if you want chats to survive a page reload.
