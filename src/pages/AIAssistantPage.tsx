import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, User, Lightbulb, Copy, Check, RefreshCw, Key, AlertCircle, PenLine } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useCV } from '../contexts/CVContext';
import { aiService } from '../services/aiService';
import { APIKeyModal } from '../components/ai/APIKeyModal';

interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
}

const AI_PROMPTS = [
  {
    title: 'Improve Summary',
    description: 'Enhance your professional summary',
    prompt: 'Help me improve my professional summary to make it more compelling and impactful.',
  },
  {
    title: 'Optimize Experience',
    description: 'Better describe your work experience',
    prompt: 'Help me rewrite my work experience descriptions to be more achievement-focused and impactful.',
  },
  {
    title: 'Skills Suggestions',
    description: 'Get relevant skills recommendations',
    prompt: 'Based on my experience, suggest additional skills I should add to my CV.',
  },
  {
    title: 'Cover Letter',
    description: 'Generate a cover letter',
    prompt: 'Help me write a compelling cover letter based on my CV.',
  },
  {
    title: 'Interview Prep',
    description: 'Prepare for interviews',
    prompt: 'Help me prepare for interviews based on my CV and experience.',
  },
  {
    title: 'Career Advice',
    description: 'Get personalized career guidance',
    prompt: 'Provide career advice based on my current CV and experience.',
  },
];

function createWelcomeMessage(): Message {
  return {
    id: 'welcome',
    content:
      "Hello! I'm your AI resume assistant. I can help you improve your resume, write cover letters, prepare for interviews, and give career advice. How can I help you today?",
    role: 'assistant',
    timestamp: new Date(),
  };
}

export function AIAssistantPage() {
  const navigate = useNavigate();
  const { currentCV } = useCV();
  const [messages, setMessages] = useState<Message[]>([createWelcomeMessage()]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [typingMessageId, setTypingMessageId] = useState<string | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [showAPIKeyModal, setShowAPIKeyModal] = useState(false);
  const [hasKey, setHasKey] = useState(aiService.hasApiKey());
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const typingIntervalRef = useRef<number | null>(null);
  const autoScrollRef = useRef(true);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const stopTyping = () => {
    if (typingIntervalRef.current !== null) {
      window.clearInterval(typingIntervalRef.current);
      typingIntervalRef.current = null;
    }
    setTypingMessageId(null);
  };

  useEffect(() => {
    return () => {
      if (typingIntervalRef.current !== null) {
        window.clearInterval(typingIntervalRef.current);
      }
    };
  }, []);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    autoScrollRef.current = distanceFromBottom < 80;
  };

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || !autoScrollRef.current) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, isLoading]);

  const typeMessage = (fullText: string, messageId: string) => {
    stopTyping();
    autoScrollRef.current = true;

    setMessages((prev) => [
      ...prev,
      {
        id: messageId,
        content: '',
        role: 'assistant',
        timestamp: new Date(),
      },
    ]);
    setTypingMessageId(messageId);

    let index = 0;
    const charsPerTick = 3;
    const intervalMs = 16;

    typingIntervalRef.current = window.setInterval(() => {
      index = Math.min(index + charsPerTick, fullText.length);
      const nextSlice = fullText.slice(0, index);

      setMessages((prev) =>
        prev.map((msg) => (msg.id === messageId ? { ...msg, content: nextSlice } : msg))
      );

      if (index >= fullText.length) {
        stopTyping();
      }
    }, intervalMs);
  };

  const handleSendMessage = async (content: string) => {
    const text = content.trim();
    if (!text || isLoading || typingMessageId) return;

    if (!aiService.hasApiKey()) {
      setShowAPIKeyModal(true);
      return;
    }

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      content: text,
      role: 'user',
      timestamp: new Date(),
    };

    autoScrollRef.current = true;
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await aiService.generateResponse(text, currentCV);
      setIsLoading(false);
      typeMessage(response, `ai-${Date.now()}`);
    } catch (error: any) {
      setIsLoading(false);
      typeMessage(
        `Sorry, I could not answer: ${error?.message || 'Unknown error'}. Check your API key or try again.`,
        `ai-err-${Date.now()}`
      );
    }
  };

  const handlePromptClick = (prompt: string) => {
    setInputValue(prompt);
    inputRef.current?.focus();
  };

  const copyToClipboard = async (content: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const clearChat = () => {
    stopTyping();
    autoScrollRef.current = true;
    setMessages([createWelcomeMessage()]);
  };

  return (
    <div className="min-h-screen bg-gray-900 p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4 mb-4"
          >
            <div className="w-12 h-12 bg-brand-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <PenLine className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold text-gray-100">Writing Assistant</h1>
              <p className="text-gray-400 text-sm sm:text-base">
                Optional help for your resume, cover letters and interviews
              </p>
            </div>
          </motion.div>

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={clearChat} className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Clear Chat
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowAPIKeyModal(true)}
              className="gap-2"
            >
              <Key className="w-4 h-4" />
              {hasKey ? 'Update API Key' : 'Set API Key'}
            </Button>
            {currentCV && (
              <Button variant="ghost" size="sm" onClick={() => navigate('/editor')}>
                Back to Editor
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          {/* Chat */}
          <div className="lg:col-span-3">
            <Card className="!p-0 h-[600px] flex flex-col overflow-hidden shadow-sm">
              <div
                ref={scrollContainerRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4"
              >
                <AnimatePresence initial={false}>
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {message.role === 'assistant' && (
                        <div className="w-8 h-8 bg-brand-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <PenLine className="w-4 h-4 text-white" />
                        </div>
                      )}

                      <div className={`max-w-[85%] ${message.role === 'user' ? 'order-first' : ''}`}>
                        <div
                          className={`text-sm sm:text-base ${
                            message.role === 'user'
                              ? 'bg-brand-500 text-white rounded-2xl px-4 py-3'
                              : 'text-gray-100 py-1'
                          }`}
                        >
                          <p className="whitespace-pre-wrap leading-relaxed">
                            {message.content}
                            {typingMessageId === message.id && (
                              <span
                                className="inline-block w-[2px] h-4 bg-brand-400 align-middle ml-0.5 animate-pulse"
                                aria-hidden="true"
                              />
                            )}
                          </p>
                        </div>

                        {message.role === 'assistant' && typingMessageId !== message.id && (
                          <div className="flex items-center gap-2 mt-1.5 px-1">
                            <button
                              type="button"
                              onClick={() => copyToClipboard(message.content, message.id)}
                              className="text-gray-500 hover:text-gray-300 transition-colors"
                              aria-label="Copy message"
                            >
                              {copiedMessageId === message.id ? (
                                <Check className="w-4 h-4 text-green-400" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                            <span className="text-xs text-gray-500">
                              {message.timestamp.toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        )}
                      </div>

                      {message.role === 'user' && (
                        <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-gray-300" />
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>

                {isLoading && (
                  <div className="flex gap-3 justify-start">
                    <div className="w-8 h-8 bg-brand-500 rounded-full flex items-center justify-center">
                      <PenLine className="w-4 h-4 text-white" />
                    </div>
                    <div className="py-1">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-brand-500 rounded-full animate-pulse" />
                          <div
                            className="w-2 h-2 bg-brand-500 rounded-full animate-pulse"
                            style={{ animationDelay: '0.15s' }}
                          />
                          <div
                            className="w-2 h-2 bg-brand-500 rounded-full animate-pulse"
                            style={{ animationDelay: '0.3s' }}
                          />
                        </div>
                        <span className="text-gray-400 text-sm">AI is thinking...</span>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Input */}
              <div className="p-4 sm:p-5 border-t border-gray-700/60">
                {!hasKey && (
                  <div className="mb-3 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-yellow-300 flex-shrink-0" />
                    <p className="text-sm text-yellow-300">
                      Add your Google Gemini API key to start chatting.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowAPIKeyModal(true)}
                      className="ml-auto text-sm font-medium text-yellow-300 underline underline-offset-2 whitespace-nowrap"
                    >
                      Set key
                    </button>
                  </div>
                )}
                <div className="flex gap-2 items-end">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage(inputValue);
                      }
                    }}
                    placeholder={
                      hasKey
                        ? 'Ask anything about your resume... (Shift+Enter for a new line)'
                        : 'Set an API key to start chatting...'
                    }
                    className="flex-1 resize-none max-h-32 px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200"
                    disabled={isLoading || Boolean(typingMessageId)}
                  />
                  <Button
                    onClick={() => handleSendMessage(inputValue)}
                    disabled={!inputValue.trim() || isLoading || Boolean(typingMessageId)}
                    className="px-4 py-2.5"
                    aria-label="Send message"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            <Card className="!p-5">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-brand-400" />
                <h2 className="text-base font-semibold text-gray-100">Quick prompts</h2>
              </div>

              <div className="space-y-2">
                {AI_PROMPTS.map((prompt) => (
                  <button
                    key={prompt.title}
                    type="button"
                    onClick={() => handlePromptClick(prompt.prompt)}
                    className="w-full text-left p-3 rounded-lg bg-gray-900 border border-gray-700 hover:bg-gray-700/60 transition-colors group"
                  >
                    <h3 className="text-sm font-medium text-gray-100 group-hover:text-brand-400 transition-colors">
                      {prompt.title}
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">{prompt.description}</p>
                  </button>
                ))}
              </div>

              {currentCV && (
                <div className="mt-5 pt-4 border-t border-gray-700">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">
                    Current resume
                  </h3>
                  <p className="text-sm text-gray-200 truncate">{currentCV.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {currentCV.sections.filter((s) => s.visible).length} visible sections
                  </p>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      <APIKeyModal
        isOpen={showAPIKeyModal}
        onClose={() => {
          setShowAPIKeyModal(false);
          setHasKey(aiService.hasApiKey());
        }}
      />
    </div>
  );
}
