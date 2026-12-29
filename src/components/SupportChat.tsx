import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types/gas';
import {
  Send,
  X,
  Bot,
  PhoneCall,
  Trash2,
  Zap,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { soundManager } from '../utils/audioUtils';

interface SupportChatProps {
  isOpen: boolean;
  onClose: () => void;
}

const CHAT_STORAGE_KEY = 'gasfacil_gemini_chat_history_v1';

const INITIAL_WELCOME_MESSAGE: ChatMessage = {
  id: 'm-1',
  sender: 'bot',
  text: 'Olá! Sou o Assistente GásFácil Angola com IA Gemini. Posso ajudar com pedidos, compatibilidade de botijas Sonangás/Pumangol, segurança contra fugas, pagamentos QR Multicaixa e análise de consumo.',
  time: 'Agora',
  quickReplies: [
    'Tempo de entrega em Luanda',
    'Compatibilidade Sonangás e Pumangol',
    'Cheiro a gás: o que fazer?',
    'Dúvidas com Multicaixa Express QR'
  ]
};

type GeminiChatModel = 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite';

export const SupportChat: React.FC<SupportChatProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [INITIAL_WELCOME_MESSAGE];
  });

  const [selectedModel, setSelectedModel] = useState<GeminiChatModel>('gemini-4-hydrogen');
  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // ignore storage errors
    }
  }, [messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, errorMessage]);

  if (!isOpen) return null;

  const handleClearHistory = () => {
    setMessages([INITIAL_WELCOME_MESSAGE]);
    setErrorMessage(null);
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputVal).trim();
    if (!text || isTyping) return;

    const nowTime = new Date().toLocaleTimeString('pt-AO', {
      hour: '2-digit',
      minute: '2-digit'
    });

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text,
      time: nowTime
    };

    const historyPayload = messages
      .filter((m) => m.id !== 'm-1')
      .map((m) => ({
        role: m.sender === 'user' ? ('user' as const) : ('model' as const),
        text: m.text
      }));

    setMessages((prev) => [...prev, userMsg]);
    setInputVal('');
    setErrorMessage(null);
    setIsTyping(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: historyPayload,
          model: selectedModel
        })
      });

      const data = (await response.json()) as { reply?: string; error?: string; model?: string };

      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Não foi possível obter resposta do servidor Gemini.');
      }

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'agent',
        text: data.reply,
        time: new Date().toLocaleTimeString('pt-AO', {
          hour: '2-digit',
          minute: '2-digit'
        })
      };

      setMessages((prev) => [...prev, botMsg]);
      soundManager.playNotificationSound();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao comunicar com o assistente Gemini.';
      setErrorMessage(msg);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 sm:inset-auto sm:bottom-4 sm:right-4 z-50 w-full sm:w-[410px] bg-white dark:bg-slate-900 rounded-none sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col h-full sm:h-[620px] overflow-hidden animate-in slide-in-from-bottom-5">
      {/* Chat Header */}
      <div className="p-4 bg-gradient-to-r from-slate-900 to-amber-950 text-white border-b border-amber-500/20 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
                <Bot className="w-5 h-5" />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-900" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-white">
                Assistente GásFácil (Gemini)
              </h4>
              <p className="text-[11px] text-amber-300">
                Especialista GPL Angola • Histórico Multi-turno
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1">
            <button
              type="button"
              onClick={handleClearHistory}
              title="Limpar histórico da conversa"
              className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar chat"
              className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Model Selector Bar */}
        <div className="flex items-center space-x-1.5 bg-slate-950/60 p-1 rounded-xl border border-white/10 text-[11px]">
          <button
            type="button"
            onClick={() => setSelectedModel('gemini-4-hydrogen')}
            className={`flex-1 py-1 px-2 rounded-lg font-bold flex items-center justify-center space-x-1 transition-all cursor-pointer ${
              selectedModel === 'gemini-4-hydrogen'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>Gemini 4 Hydrogen</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedModel('gemini-3.1-flash-lite')}
            className={`flex-1 py-1 px-2 rounded-lg font-bold flex items-center justify-center space-x-1 transition-all cursor-pointer ${
              selectedModel === 'gemini-3.1-flash-lite'
                ? 'bg-emerald-400 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Zap className="w-3 h-3" />
            <span>3.1 Flash Lite (Rápido)</span>
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div
        ref={scrollRef}
        className="p-4 flex-1 overflow-y-auto space-y-3.5 bg-slate-50 dark:bg-slate-950/50 text-xs"
      >
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          return (
            <div
              key={m.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1.5`}
            >
              <div
                className={`max-w-[85%] p-3.5 rounded-2xl whitespace-pre-wrap ${
                  isUser
                    ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none border border-slate-200 dark:border-slate-700 shadow-sm leading-relaxed'
                }`}
              >
                {m.text}
              </div>

              {m.quickReplies && m.quickReplies.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {m.quickReplies.map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSendMessage(q)}
                      className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-slate-700 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-300 rounded-full border border-slate-200 dark:border-slate-700 text-[11px] font-medium transition-all cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              <span className="text-[10px] text-slate-400 px-1">{m.time}</span>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center space-x-2 text-slate-400 text-xs p-2">
            <div className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" />
            <div
              className="w-2 h-2 rounded-full bg-amber-500 animate-bounce"
              style={{ animationDelay: '0.2s' }}
            />
            <div
              className="w-2 h-2 rounded-full bg-amber-500 animate-bounce"
              style={{ animationDelay: '0.4s' }}
            />
            <span className="text-[11px]">Gemini a responder...</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed">{errorMessage}</div>
          </div>
        )}
      </div>

      {/* Quick Call Emergency banner */}
      <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/40 border-t border-amber-200 dark:border-amber-900/60 flex items-center justify-between text-[11px]">
        <span className="text-amber-900 dark:text-amber-200 font-medium">
          Dúvidas urgentes ou fugas?
        </span>
        <a
          href="tel:+244923111222"
          className="font-bold text-amber-700 dark:text-amber-300 flex items-center space-x-1 hover:underline"
        >
          <PhoneCall className="w-3 h-3" />
          <span>Ligar: 923 111 222</span>
        </a>
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center space-x-2"
      >
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Escreva a sua dúvida sobre o gás..."
          className="flex-1 px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs outline-none focus:ring-2 focus:ring-amber-500 dark:text-white"
        />
        <button
          type="submit"
          disabled={isTyping}
          className="p-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl transition-all cursor-pointer font-bold shadow-md shadow-amber-500/20 disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
