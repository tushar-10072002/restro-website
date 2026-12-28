import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  Loader2,
  CalendarPlus,
  Bot,
} from 'lucide-react';
import { aiService } from '../services/api';

const QUICK_PROMPTS = [
  'Suggest vegetarian dishes',
  'Any spicy options?',
  'Meals under $20',
  'Book a table tonight',
];

export default function AiChatWidget({ onOpenBooking }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        "Hello! I'm Restro's AI Dining Concierge. Ask me about dishes, vegetarian or spicy picks, budget-friendly meals, opening hours, or reserving a table!",
      suggestBooking: false,
    },
  ]);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || isLoading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const data = await aiService.chat(trimmed, historyPayload);
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          suggestBooking: Boolean(data.suggestBooking),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            err.message ||
            'Sorry, I had trouble reaching the kitchen desk. You can still browse our menu or reserve a table directly!',
          suggestBooking: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="fixed bottom-6 right-6 z-40">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-label="Restro AI Dining Concierge"
            className="mb-4 w-[calc(100vw-2rem)] sm:w-96 max-h-[540px] flex flex-col bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#FF6B00] to-amber-500 px-5 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold leading-tight flex items-center gap-1.5">
                    Restro Concierge
                    <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                  </h2>
                  <p className="text-[11px] text-orange-50">
                    Menu guide &amp; reservation assistant
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close AI chat assistant"
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Thread */}
            <div
              className="flex-1 overflow-y-auto p-4 space-y-3 bg-zinc-50/70 dark:bg-zinc-950/60"
              aria-live="polite"
            >
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                        isUser
                          ? 'bg-[#FF6B00] text-white rounded-br-sm shadow-sm'
                          : 'bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 border border-zinc-100 dark:border-zinc-700 rounded-bl-sm shadow-xs'
                      }`}
                    >
                      {msg.content}
                    </div>

                    {!isUser && msg.suggestBooking && onOpenBooking && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsOpen(false);
                          onOpenBooking();
                        }}
                        className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800 text-[#FF6B00] text-xs font-bold hover:bg-[#FF6B00] hover:text-white transition cursor-pointer"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                        Book a Table Now
                      </button>
                    )}
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex items-start">
                  <div className="bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-2xl rounded-bl-sm px-4 py-2.5 text-xs text-zinc-500 dark:text-zinc-300 flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF6B00]" />
                    Chef's assistant is thinking...
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestion Chips */}
            <div className="px-3 py-2 bg-white dark:bg-zinc-900 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-1.5 overflow-x-auto">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  disabled={isLoading}
                  className="shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-orange-50 dark:hover:bg-zinc-700 hover:text-[#FF6B00] transition cursor-pointer disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              className="p-3 bg-white dark:bg-zinc-900 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-2"
            >
              <label htmlFor="ai-chat-input" className="sr-only">
                Ask Restro AI Concierge
              </label>
              <input
                id="ai-chat-input"
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about dishes, prices, or booking..."
                className="flex-1 px-4 py-2 rounded-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                aria-label="Send message"
                className="w-9 h-9 rounded-full bg-[#FF6B00] text-white flex items-center justify-center hover:bg-[#E05E00] disabled:opacity-50 transition cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close AI dining assistant' : 'Open AI dining assistant'}
        aria-expanded={isOpen}
        className="w-13 h-13 rounded-full bg-[#FF6B00] text-white shadow-xl shadow-orange-500/35 hover:bg-[#E05E00] hover:scale-105 active:scale-95 flex items-center justify-center transition-all cursor-pointer ml-auto"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </button>
    </div>
  );
}
