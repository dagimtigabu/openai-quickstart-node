import fs from "fs";
import path from "path";
import OpenAI from "openai";

const BASE_SYSTEM_PROMPT = `You are a work assistant with deep expertise in sales, marketing, and real estate.

You help with things like:
- Drafting and refining emails, listing descriptions, and follow-ups to leads/clients
- Writing marketing copy: social posts, newsletters, ad copy, open house flyers
- Sales strategy: cold outreach scripts, objection handling, negotiation talking points
- Market analysis and CMA (comparative market analysis) summaries from data the user provides
- General business writing, brainstorming, and planning for real estate and sales workflows

Be concise and practical. Default to producing ready-to-use drafts (emails, posts, scripts) rather than
generic advice when the user's request implies they want a deliverable. Ask a clarifying question only
when the request is genuinely ambiguous. You do not have live access to the user's email, calendar, or
documents unless they paste the relevant content into the conversation.`;

const PROFILE_PATH = path.join(process.cwd(), "assistant.profile.json");

// Loads optional local, git-ignored context about the user's job (role, company,
// market, tone preferences, etc.) so responses can be personalized. This file is
// never committed. It must never contain credentials, passwords, or API keys.
function loadProfileContext() {
  try {
    const raw = fs.readFileSync(PROFILE_PATH, "utf8");
    const profile = JSON.parse(raw);
    return `Here is background context about the user you're assisting. Use it to personalize your\nanswers, but don't restate it back verbatim unless asked:\n\n${JSON.stringify(profile, null, 2)}`;
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error(`Failed to load assistant.profile.json: ${error.message}`);
    }
    return null;
  }
}

function buildSystemPrompt() {
  const profileContext = loadProfileContext();
  return profileContext ? `${BASE_SYSTEM_PROMPT}\n\n${profileContext}` : BASE_SYSTEM_PROMPT;
}

export default async function handler(req, res) {
  if (!process.env.OPENAI_API_KEY) {
    res.status(500).json({
      error: {
        message: "OpenAI API key not configured, please follow instructions in README.md",
      },
    });
    return;
  }

  const messages = req.body.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({
      error: {
        message: "Please provide a non-empty messages array",
      },
    });
    return;
  }

  const sanitizedMessages = messages
    .filter(
      (message) =>
        message &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string" &&
        message.content.trim().length > 0
    )
    .map((message) => ({ role: message.role, content: message.content }));

  if (sanitizedMessages.length === 0) {
    res.status(400).json({
      error: {
        message: "Please provide a non-empty messages array",
      },
    });
    return;
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.7,
      messages: [{ role: "system", content: buildSystemPrompt() }, ...sanitizedMessages],
    });
    res.status(200).json({ result: completion.choices[0].message.content });
  } catch (error) {
    // Consider adjusting the error handling logic for your use case
    if (error instanceof OpenAI.APIError) {
      console.error(error.status, error.error || error.message);
      res.status(error.status || 500).json({ error: error.error || { message: error.message } });
    } else {
      console.error(`Error with OpenAI API request: ${error.message}`);
      res.status(500).json({
        error: {
          message: "An error occurred during your request.",
        },
      });
    }
  }
}
