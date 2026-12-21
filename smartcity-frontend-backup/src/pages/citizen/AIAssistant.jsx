import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft, Bot, Send, Sparkles,
  UserRound, Languages, MessageCircle
} from "lucide-react";

const suggestions = [
  "How can I report a pothole?",
  "How do I track my complaint?",
  "मुझे कचरे की शिकायत करनी है",
  "रस्त्यावरील खड्ड्याची तक्रार कशी करावी?"
];

function getDemoReply(question, language) {
  const q = question.toLowerCase();

  if (language === "Hindi") {
    return "SmartCity AI में शिकायत दर्ज करने के लिए Report Complaint पेज खोलें। समस्या का विवरण, स्थान और फोटो जोड़ें। यह अभी डेमो असिस्टेंट है।";
  }

  if (language === "Marathi") {
    return "SmartCity AI मध्ये तक्रार नोंदवण्यासाठी Report Complaint पेज उघडा. समस्येचे वर्णन, ठिकाण आणि फोटो जोडा. हा सध्या डेमो असिस्टंट आहे.";
  }

  if (q.includes("track") || q.includes("status")) {
    return "Open My Complaints, select your complaint and view its status timeline. This is a demo response.";
  }

  if (q.includes("pothole") || q.includes("road")) {
    return "Open Report Complaint, select Road & Potholes, describe the issue and add its location. This is a demo response.";
  }

  return "You can report civic problems, track complaints and view updates using SmartCity AI. This assistant currently uses demo responses.";
}

export default function AIAssistant() {
  const [language, setLanguage] = useState("English");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "bot",
      text: "Hello! I am your SmartCity AI demo assistant. How can I help you today?"
    }
  ]);

  function sendMessage(text = input) {
    const question = text.trim();
    if (!question) return;

    const now = Date.now();

    setMessages(prev => [
      ...prev,
      { id: now, sender: "user", text: question },
      {
        id: now + 1,
        sender: "bot",
        text: getDemoReply(question, language)
      }
    ]);

    setInput("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage();
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 text-slate-900 md:p-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/citizen"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </Link>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-3 text-3xl font-bold">
              <Bot className="text-blue-700" size={34} />
              SmartCity AI Assistant
            </h1>
            <p className="mt-2 text-slate-500">
              Get help with civic complaints and city services.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2">
            <Languages size={19} className="text-blue-700" />
            <select
              value={language}
              onChange={e => setLanguage(e.target.value)}
              className="bg-transparent outline-none"
            >
              <option>English</option>
              <option>Hindi</option>
              <option>Marathi</option>
            </select>
          </div>
        </div>

        <div className="mt-7 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 bg-blue-50 p-5">
            <div className="rounded-xl bg-blue-700 p-3 text-white">
              <Sparkles size={23} />
            </div>
            <div>
              <h2 className="font-bold">SmartCity Assistant</h2>
              <p className="text-xs text-slate-500">
                Demo mode – predefined responses
              </p>
            </div>
          </div>

          <div className="h-[430px] space-y-5 overflow-y-auto p-5 md:p-7" aria-live="polite">
            {messages.map(message => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.sender === "bot" && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                    <Bot size={20} />
                  </div>
                )}

                <div
                  className={`max-w-[80%] rounded-2xl px-5 py-4 text-sm leading-7 ${
                    message.sender === "user"
                      ? "bg-blue-700 text-white"
                      : "bg-slate-100 text-slate-800"
                  }`}
                >
                  {message.text}
                </div>

                {message.sender === "user" && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                    <UserRound size={19} />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 p-5">
            <div className="mb-4 flex flex-wrap gap-2">
              {suggestions.map(suggestion => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => sendMessage(suggestion)}
                  className="rounded-full border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex gap-3">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Ask about a civic issue..."
                aria-label="Message"
                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
              />

              <button
                type="submit"
                disabled={!input.trim()}
                className="rounded-xl bg-blue-700 px-5 py-3 text-white disabled:opacity-50"
                aria-label="Send message"
              >
                <Send size={20} />
              </button>
            </form>

            <p className="mt-3 text-xs text-slate-400">
              <MessageCircle size={13} className="mr-1 inline" />
              Demo assistant only. For urgent hazards, contact local emergency services.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}