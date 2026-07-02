import Head from "next/head";
import { useEffect, useRef, useState } from "react";
import styles from "./index.module.css";

const SUGGESTIONS = [
  "Draft a follow-up email to a lead who toured a property last week",
  "Write an Instagram caption for a new listing",
  "Give me 3 subject lines for a monthly market update newsletter",
  "Outline a cold call script for expired listings",
];

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text) {
    const content = text.trim();
    if (!content || loading) return;

    const nextMessages = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ messages: nextMessages }),
      });

      const data = await response.json();
      if (response.status !== 200) {
        throw data.error || new Error(`Request failed with status ${response.status}`);
      }

      setMessages([...nextMessages, { role: "assistant", content: data.result }]);
    } catch (error) {
      // Consider implementing your own error handling logic here
      console.error(error);
      setMessages([
        ...nextMessages,
        { role: "assistant", content: `Sorry, something went wrong: ${error.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  return (
    <div>
      <Head>
        <title>Work Assistant</title>
        <link rel="icon" href="/dog.png" />
      </Head>

      <main className={styles.main}>
        <h3>Sales, Marketing &amp; Real Estate Assistant</h3>

        {messages.length === 0 && (
          <div className={styles.suggestions}>
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className={styles.suggestion}
                onClick={() => sendMessage(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <div className={styles.chat}>
          {messages.map((message, index) => (
            <div
              key={index}
              className={
                message.role === "user" ? styles.userMessage : styles.assistantMessage
              }
            >
              {message.content}
            </div>
          ))}
          {loading && <div className={styles.assistantMessage}>Thinking…</div>}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={onSubmit} className={styles.form}>
          <input
            type="text"
            name="message"
            placeholder="Ask about a listing, a campaign, a follow-up email…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <input type="submit" value="Send" disabled={loading} />
        </form>
      </main>
    </div>
  );
}
