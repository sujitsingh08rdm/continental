import { useEffect, useRef, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import {
  Bot,
  User,
  Send,
  Sparkles,
  Headphones,
  MessageCircle,
  RotateCcw,
} from "lucide-react";
import httpRequest from "../../utils/httpRequest";
import AllHotels from "./AllHotels";
import RegisterHotel from "./RegisterHotel";
import Bookings from "./Bookings";
import EditHotel from "./AiComponent/EditHotel";
import DeleteHotel from "./AiComponent/DeleteHotel";
import AllRooms from "./AllRooms";
import AddRoom from "./AddRoom";
import EditRoom from "./AiComponent/EditRoom";
import DeleteRoom from "./AiComponent/DeleteRoom";

type Message = {
  id: number;
  role: "user" | "assistant";
  content: ReactNode;
};

const suggestions = [
  "Show All Registered Hotel?",
  "I Want to Register a Hotel?",
  "Need to Edit Hotel details?",
  "Show all booking status?",
];

const initialMessages: Message[] = [
  {
    id: 1,
    role: "assistant",
    content:
      "Hello! 👋 Welcome to **Continental AI Support**.\n\nI'm your virtual hotel booking assistant. I can help you with reservations, cancellations, payments, refunds, and much more.\n\nHow can I assist you today?",
  },
];

const AiChat = () => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  const handleSendMessage = async (text?: string) => {
    const message = (text ?? input).trim();

    if (!message || isLoading) return;

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: message,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const { data } = await httpRequest.post("/api/ai/", {
        prompt: message,
      });
      console.log("AI response:", data);
      console.log("Response type:", data.type);

      let content: ReactNode;

      if (typeof data === "string") {
        content = data;
      } else if (data.type === "ALL_HOTELS") {
        content = <AllHotels />;
      } else if (data.type === "REGISTER_HOTEL") {
        content = <RegisterHotel />;
      } else if (data.type === "SHOW_ALL_BOOKINGS") {
        content = <Bookings />;
      } else if (data.type === "EDIT_HOTEL") {
        content = <EditHotel />;
      } else if (data.type === "DELETE_HOTEL") {
        content = <DeleteHotel />;
      } else if (data.type === "ALL_ROOMS") {
        content = <AllRooms />;
      } else if (data.type === "CREATE_ROOM") {
        content = <AddRoom />;
      } else if (data.type === "EDIT_ROOM") {
        content = <EditRoom />;
      } else if (data.type === "DELETE_ROOM") {
        content = <DeleteRoom />;
      } else {
        content = "Sorry, I couldn't understand the response.";
      }

      const assistantMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: "Sorry, something went wrong. Please try again in a moment.",
        },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleReset = () => {
    if (isLoading) return;
    setMessages(initialMessages);
    setInput("");
  };

  return (
    <div className="flex h-[calc(100vh-90px)] min-h-[500px] flex-col overflow-hidden m-1 rounded-md border border-gray-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-7">
        <div className="flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Bot size={23} />

            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              AI Support Assistant
            </h2>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-500">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              Online · Always here to help
            </div>
          </div>
        </div>

        <button
          onClick={handleReset}
          disabled={isLoading}
          className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCcw size={15} />
          <span className="hidden sm:inline">New Chat</span>
        </button>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 space-y-6 overflow-y-auto bg-gray-50/50 px-4 py-6 sm:px-7">
        {/* Welcome label */}
        <div className="flex justify-center">
          <span className="rounded-full bg-white px-4 py-1.5 text-xs text-gray-400 shadow-sm ring-1 ring-gray-100">
            <Sparkles size={12} className="mr-1 inline text-indigo-500" />
            Your personal booking assistant
          </span>
        </div>

        {messages.map((message) => {
          const isUser = message.role === "user";

          return (
            <div
              key={message.id}
              className={`flex items-start gap-3 ${
                isUser ? "flex-row-reverse" : ""
              }`}
            >
              {/* Avatar */}
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  isUser
                    ? "bg-indigo-600 text-white"
                    : "border border-gray-200 bg-white text-indigo-600"
                }`}
              >
                {isUser ? <User size={17} /> : <Bot size={19} />}
              </div>

              {/* Message */}
              <div
                className={`max-w-[85%] sm:max-w-[75%] ${
                  isUser ? "items-end" : "items-start"
                } flex flex-col`}
              >
                <span className="mb-1.5 px-1 text-xs font-medium text-gray-500">
                  {isUser ? "You" : "Continental AI"}
                </span>

                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-7 ${
                    isUser
                      ? "rounded-tr-sm bg-indigo-600 text-white"
                      : "rounded-tl-sm border border-gray-100 bg-white text-gray-700 shadow-sm"
                  }`}
                >
                  {isUser ? (
                    <div className="whitespace-pre-wrap">{message.content}</div>
                  ) : typeof message.content === "string" ? (
                    <div className="prose prose-sm max-w-none prose-p:my-1.5 prose-headings:my-2 prose-ul:my-2 prose-ol:my-2 prose-li:my-0 prose-strong:text-gray-900 prose-a:text-indigo-600">
                      <ReactMarkdown>{message.content}</ReactMarkdown>
                    </div>
                  ) : (
                    message.content
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-indigo-600">
              <Bot size={19} />
            </div>

            <div>
              <span className="mb-1.5 block px-1 text-xs font-medium text-gray-500">
                Continental AI
              </span>

              <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-gray-100 bg-white px-4 py-4 shadow-sm">
                <span className="text-xs text-gray-500">Thinking</span>

                <div className="flex gap-1">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500"
                      style={{
                        animationDelay: `${dot * 150}ms`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length === 1 && (
        <div className="border-t border-gray-100 bg-white px-4 pt-4 sm:px-7">
          <p className="mb-3 text-xs font-medium text-gray-500">
            <MessageCircle size={13} className="mr-1 inline" />
            Suggested questions
          </p>

          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                disabled={isLoading}
                onClick={() => handleSendMessage(suggestion)}
                className="rounded-full border border-gray-200 bg-white px-3 py-2 text-xs text-gray-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-gray-100 bg-white p-4 sm:px-7 sm:py-5">
        <div className="flex items-end gap-3 rounded-xl border border-gray-200 bg-white p-2 transition focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-50">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder="Ask anything about your bookings..."
            className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-gray-700 outline-none placeholder:text-gray-400 disabled:opacity-50"
          />

          <button
            onClick={() => handleSendMessage()}
            disabled={!input.trim() || isLoading}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
          >
            <Send size={17} />
          </button>
        </div>

        <p className="mt-2 text-center text-[11px] text-gray-400">
          <Headphones size={12} className="mr-1 inline" />
          AI responses may not always be accurate. Verify important booking
          details.
        </p>
      </div>
    </div>
  );
};

export default AiChat;
