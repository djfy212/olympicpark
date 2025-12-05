import { useState, useEffect, useRef } from 'react';
import { X, Send, ChevronUp, ChevronDown } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { sendChatMessage } from '../lib/chatService';
import type { FAQ } from '../types';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showBubble, setShowBubble] = useState(true);
  const [showFAQs, setShowFAQs] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadFAQs();
    const bubbleInterval = setInterval(() => {
      if (!isOpen) {
        setShowBubble((prev) => !prev);
      }
    }, 5000);
    return () => clearInterval(bubbleInterval);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: '1',
          text: '안녕하세요! 올림픽공원 안내 백호돌이입니다. 무엇을 도와드릴까요?',
          sender: 'bot',
          timestamp: new Date(),
        },
      ]);
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadFAQs = async () => {
    const { data, error } = await supabase
      .from('faq')
      .select('*');
      // .order('priority', { ascending: true });

    if (!error && data) {
      setFaqs(data);
    }
  };

  const findAnswerInFAQs = (question: string): string | null => {
    const normalizedQuestion = question.toLowerCase().trim();

    const keywords = {
      화장실: ['화장실', 'toilets', 'restroom'],
      약국: ['약국', 'pharmacy'],
      대피시설: ['대피', 'shelter', '대피소'],
      aed: ['aed', '자동심장충격기', '심장충격기'],
      주차장: ['주차', 'parking', '주차장'],
      병원: ['병원', 'hospital'],
    };

    for (const [category, terms] of Object.entries(keywords)) {
      if (terms.some(term => normalizedQuestion.includes(term))) {
        const faq = faqs.find(f =>
          f.question.toLowerCase().includes(category) ||
          f.answer.toLowerCase().includes(category)
        );
        if (faq) return faq.answer;
      }
    }

    return null;
  };

  const handleSend = async () => {
    console.log("🔥 handleSend 실행됨");
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date(),
    };

    const currentInput = inputText;
    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      const faqAnswer = findAnswerInFAQs(currentInput);

      let replyText: string;

      if (faqAnswer) {
        replyText = faqAnswer;
        await new Promise(resolve => setTimeout(resolve, 600));
      } else {
        try {
          console.log("📡 sendChatMessage 호출:", currentInput);
          replyText = await sendChatMessage(currentInput);
        } catch (error) {
          replyText = '죄송합니다. 해당 질문에 대한 답변을 찾지 못했습니다. 시설 정보 메뉴에서 자세한 정보를 확인하시거나, 다시 질문해 주세요.';
        }
      }

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: replyText,
        sender: 'bot',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: '죄송합니다. 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickQuestion = (question: string) => {
    setInputText(question);
    setShowFAQs(false);
    setTimeout(() => handleSend(), 100);
  };

  return (
    <>
      {!isOpen && showBubble && (
        <div className="fixed bottom-28 right-6 z-50 animate-fadeIn">
          <div className="relative bg-white rounded-2xl shadow-xl px-5 py-3 max-w-xs">
            <p className="text-sm text-gray-700 font-medium">궁금한 사항이 있으신가요?</p>
            <div className="absolute bottom-0 right-8 transform translate-y-1/2">
              <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[10px] border-t-white"></div>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-br from-[#6DC067] to-[#00B259] rounded-full shadow-2xl hover:scale-110 transition-transform z-50 flex items-center justify-center animate-bounce-slow"
      >
        {isOpen ? (
          <X size={28} className="text-white" />
        ) : (
          <img
            src="/백호돌이 얼굴 아이콘.png"
            alt="Hodori"
            className="w-12 h-12 object-contain"
          />
        )}
      </button>

      {isOpen && (
        <div className="fixed bottom-28 right-6 w-96 max-w-[calc(100vw-3rem)] bg-white rounded-2xl shadow-2xl z-50 overflow-hidden border-2 border-[#6DC067] flex flex-col h-[600px]">
          <div className="bg-gradient-to-r from-[#00B259] to-[#6DC067] p-4 flex items-center space-x-3">
            <img
              src="/브이_백호돌이.png"
              alt="Hodori"
              className="w-12 h-12 object-contain bg-white rounded-full p-1"
            />
            <div className="text-white flex-1">
              <h3 className="font-bold text-lg">백호돌이</h3>
              <p className="text-xs text-white/80">무엇을 도와드릴까요?</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-[#F0F9F6]/30 to-white">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                    message.sender === 'user'
                      ? 'bg-gradient-to-r from-[#00B259] to-[#6DC067] text-white rounded-br-none'
                      : 'bg-white text-gray-800 shadow-md rounded-bl-none border border-gray-100'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.text}</p>
                  <p className={`text-xs mt-1 ${message.sender === 'user' ? 'text-white/70' : 'text-gray-400'}`}>
                    {message.timestamp.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white rounded-2xl px-4 py-3 shadow-md border border-gray-100">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-[#6DC067] rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-[#6DC067] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-[#6DC067] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {showFAQs && (
            <div className="px-4 py-3 bg-gradient-to-b from-white to-[#F0F9F6]/30 border-t border-gray-100 max-h-48 overflow-y-auto">
              <div className="space-y-2">
                {faqs.slice(0, 5).map((faq) => (
                  <button
                    key={faq.id}
                    onClick={() => handleQuickQuestion(faq.question)}
                    className="w-full text-left p-3 rounded-xl bg-gradient-to-r from-[#F0F9F6] to-[#E8F5F1] hover:from-[#6DC067]/20 hover:to-[#00B259]/20 transition-all border border-[#6DC067]/30 text-sm text-gray-700"
                  >
                    {faq.question}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="p-4 bg-white border-t border-gray-100">
            <button
              onClick={() => setShowFAQs(!showFAQs)}
              className="w-full flex items-center justify-center space-x-2 text-[#00B259] hover:text-[#6DC067] transition-colors mb-3 py-2 rounded-lg hover:bg-[#F0F9F6]/50"
            >
              {showFAQs ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
              <span className="text-sm font-medium">자주 묻는 질문</span>
            </button>
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="메시지를 입력하세요..."
                className="flex-1 px-4 py-3 border-2 border-[#6DC067]/30 rounded-xl focus:border-[#6DC067] focus:outline-none text-sm"
              />
              <button
                onClick={handleSend}
                disabled={!inputText.trim()}
                className="bg-gradient-to-r from-[#00B259] to-[#6DC067] text-white p-3 rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }
      `}</style>
    </>
  );
}
