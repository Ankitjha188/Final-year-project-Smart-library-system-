import { useState } from "react";
import { db } from "../../firebase";
import { collection, getDocs } from "firebase/firestore";

function AILibrarian() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "👋 Hello! I am your AI Librarian. Ask me about available books, book recommendations, summaries, authors, or study guidance.",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const typeWriterEffect = (text) => {
    let index = 0;

    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: "",
      },
    ]);

    const interval = setInterval(() => {
      index++;

      setMessages((prev) => {
        const updated = [...prev];

        updated[updated.length - 1] = {
          role: "assistant",
          content: text.slice(0, index),
        };

        return updated;
      });

      if (index >= text.length) {
        clearInterval(interval);
      }
    }, 12);
  };

  const fetchAvailableBooks = async () => {
    try {
      const booksSnap = await getDocs(collection(db, "books"));

      const books = booksSnap.docs.map((doc) => {
        const data = doc.data();

        return {
          title: data.title || data.name || "Untitled Book",
          author: data.author || "Unknown Author",
          isbn: data.isbn || "N/A",
          quantity: data.quantity || 0,
        };
      });

      return books;
    } catch (error) {
      console.error("Error fetching books:", error);
      return [];
    }
  };

  const askAI = async () => {
    if (!question.trim()) return;

    const userMessage = {
      role: "user",
      content: question,
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setQuestion("");
    setLoading(true);

    try {
      const apiKey = import.meta.env.VITE_GROQ_API_KEY;

      if (!apiKey) {
        typeWriterEffect(
          "⚠️ Groq API key is missing. Please check your .env file and restart the project."
        );
        setLoading(false);
        return;
      }

      const availableBooks = await fetchAvailableBooks();

      const bookContext =
        availableBooks.length > 0
          ? availableBooks
              .map(
                (book, index) =>
                  `${index + 1}. Title: ${book.title}, Author: ${book.author}, ISBN: ${book.isbn}, Quantity: ${book.quantity}`
              )
              .join("\n")
          : "No books are currently available in the library database.";

      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "llama-3.1-8b-instant",
            messages: [
              {
                role: "system",
                content: `
You are an AI Librarian for a Smart Library Management System.

You can answer:
- Available books in the library
- Book recommendations
- Book summaries
- Authors and subjects
- Study guidance
- Learning resources

Important rules:
- When the student asks about available books, answer using ONLY the library book data provided below.
- If a book is not present in the library data, clearly say it is not currently available in the library database.
- If quantity is greater than 0, say the book is available.
- If quantity is 0, say it is currently out of stock.
- Format answers neatly with bullet points.

Library books data:
${bookContext}
                `,
              },
              ...updatedMessages.map((msg) => ({
                role: msg.role === "assistant" ? "assistant" : "user",
                content: msg.content,
              })),
            ],
            temperature: 0.6,
            max_tokens: 900,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        typeWriterEffect(
          data?.error?.message || "Unable to contact AI service."
        );
        setLoading(false);
        return;
      }

      const aiReply =
        data?.choices?.[0]?.message?.content ||
        "Sorry, I could not generate a response.";

      typeWriterEffect(aiReply);
    } catch (error) {
      console.error(error);

      typeWriterEffect(
        "⚠️ Something went wrong. Please check your internet connection or API key."
      );
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/30 to-slate-950 text-white p-6">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            ✨ Smart AI Librarian
          </h1>

          <p className="text-gray-400 mt-3 text-lg">
            Ask about available books, summaries, recommendations, and study guidance.
          </p>
        </div>

        <div className="bg-slate-900/70 backdrop-blur-xl border border-purple-500/20 rounded-3xl overflow-hidden shadow-2xl shadow-purple-500/10">
          <div className="h-[600px] overflow-y-auto p-6 space-y-6">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] p-5 rounded-3xl animate-fadeIn ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-black rounded-br-md shadow-lg shadow-cyan-500/20"
                      : "bg-slate-800/90 border border-purple-500/20 text-gray-100 rounded-bl-md shadow-lg shadow-purple-500/10"
                  }`}
                >
                  <div className="whitespace-pre-wrap text-[15px] leading-8 tracking-wide">
                    {msg.content}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-800 border border-purple-500/20 px-5 py-4 rounded-3xl rounded-bl-md">
                  <div className="flex gap-2">
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></span>

                    <span
                      className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.15s" }}
                    ></span>

                    <span
                      className="w-2 h-2 bg-pink-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.3s" }}
                    ></span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-purple-500/20 p-5 bg-slate-950/50">
            <div className="flex gap-3">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    askAI();
                  }
                }}
                placeholder="Ask: Is Python book available in the library?"
                className="flex-1 bg-slate-800/80 border border-purple-500/20 p-4 rounded-2xl outline-none focus:border-cyan-400 text-white"
              />

              <button
                onClick={askAI}
                disabled={loading}
                className="bg-gradient-to-r from-cyan-500 to-purple-500 px-8 rounded-2xl font-bold text-black hover:scale-105 transition disabled:opacity-50"
              >
                Send
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              <button
                onClick={() =>
                  setQuestion("Show me all available books in the library")
                }
                className="text-xs bg-slate-800 border border-white/10 px-3 py-2 rounded-full hover:border-cyan-400 transition"
              >
                Show available books
              </button>

              <button
                onClick={() =>
                  setQuestion("Which Python books are available?")
                }
                className="text-xs bg-slate-800 border border-white/10 px-3 py-2 rounded-full hover:border-cyan-400 transition"
              >
                Python books
              </button>

              <button
                onClick={() =>
                  setQuestion("Recommend books for learning programming")
                }
                className="text-xs bg-slate-800 border border-white/10 px-3 py-2 rounded-full hover:border-cyan-400 transition"
              >
                Programming recommendation
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>
        {`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .animate-fadeIn {
            animation: fadeIn 0.3s ease-in-out;
          }
        `}
      </style>
    </div>
  );
}

export default AILibrarian;