'use client';

import React, { useState } from 'react';
import { Bot, Send, X, Zap, Sparkles, MessageSquare } from 'lucide-react';
import { sendGroqChat } from '../services/api';

export default function GroqChatDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'groq',
      text: 'Greetings Controller Saab! I am your Groq LPU Autonomous AI Co-Pilot for the Ghaziabad-Kanpur section. How can I assist you with train precedence or maintenance scheduling today?',
      engine: 'Groq LPU (Llama-3)'
    }
  ]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!query.trim() || loading) return;

    const userText = query;
    setQuery('');
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setLoading(true);

    try {
      const res = await sendGroqChat(userText);
      setMessages(prev => [...prev, {
        sender: 'groq',
        text: res.reply,
        engine: res.engine || 'Groq LPU'
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        sender: 'groq',
        text: 'Apologies Controller, I encountered a section network latency issue. Please check API credentials.',
        engine: 'System Error'
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-4 py-3 rounded-full shadow-2xl shadow-indigo-500/40 border border-indigo-300/30 transition-all duration-300 hover:scale-105 active:scale-95 group"
      >
        <div className="p-1 rounded-full bg-white/20">
          <Bot className="w-5 h-5 text-white" />
        </div>
        <span className="text-xs font-bold tracking-wide">Groq AI Co-Pilot</span>
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
        </span>
      </button>

      {/* Chat Drawer */}
      {isOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 text-slate-100">
          
          {/* Drawer Header */}
          <div className="p-4 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold flex items-center gap-2">
                  RAILMIND Groq Co-Pilot
                  <span className="px-2 py-0.5 text-[9px] font-extrabold bg-purple-500/20 border border-purple-500/30 text-purple-300 rounded-full">
                    LPU &lt;300ms
                  </span>
                </h3>
                <p className="text-[10px] text-slate-400">North Central Railway Section AI Assistant</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-950/50">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-xs ${
                  m.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-none'
                    : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none shadow-sm'
                }`}>
                  <p className="whitespace-pre-wrap">{m.text}</p>
                </div>
                <span className="text-[9px] font-mono text-slate-500 mt-1 px-1">
                  {m.sender === 'user' ? 'You' : m.engine || 'Groq LPU'}
                </span>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-indigo-400 font-mono p-2">
                <Zap className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                Groq LPU analyzing section state...
              </div>
            )}
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="p-3 border-t border-slate-800 bg-slate-950 flex items-center gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask Groq: Why hold Freight G-901 at Aligarh?"
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
