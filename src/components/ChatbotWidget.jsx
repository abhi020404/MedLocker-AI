import { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Send, Mic, X, Minimize2, MessageCircle } from 'lucide-react';

const SUGGESTIONS = [
  'Show my last prescription',
  'What medicines am I taking?',
  'Show my last blood test',
  'Check my reminders',
  'Health summary',
];

const formatTime = () => {
  const now = new Date();
  return now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
};

export default function ChatbotWidget() {
  const { chatbotOpen, setChatbotOpen, getChatbotResponse, user, language } = useApp();
  const [messages, setMessages] = useState([
    {
      id: 'init',
      role: 'bot',
      text: `🌟 Hi ${user?.name?.split(' ')[0] || 'there'}! I'm **Dr. Medie**, your AI health companion. How can I help you today?`,
      time: formatTime(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (chatbotOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [chatbotOpen]);

  const sendMessage = async (text) => {
    const msgText = text || input.trim();
    if (!msgText) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: msgText, time: formatTime() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate thinking delay
    await new Promise(r => setTimeout(r, 700 + Math.random() * 500));

    const response = getChatbotResponse(msgText);
    setIsTyping(false);
    const botMsg = { id: `b-${Date.now()}`, role: 'bot', text: response, time: formatTime() };
    setMessages(prev => [...prev, botMsg]);
  };

  const startVoice = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Voice recognition not supported in this browser.');
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
  };

  const renderText = (text) => {
    // Simple markdown-ish bold
    return text.split('**').map((segment, i) =>
      i % 2 === 0 ? segment : <strong key={i}>{segment}</strong>
    );
  };

  if (!chatbotOpen) {
    return (
      <div className="chatbot-fab">
        <button
          id="chatbot-trigger-btn"
          className="chatbot-bubble-trigger"
          onClick={() => setChatbotOpen(true)}
          title="Chat with Dr. Medie"
          aria-label="Open AI chatbot"
        >
          <span style={{ fontSize: '28px' }}>👩‍⚕️</span>
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Backdrop */}
      <div
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.2)', zIndex: 198 }}
        onClick={() => setChatbotOpen(false)}
      />
      <div className="chatbot-panel" role="dialog" aria-label="Dr. Medie AI Chatbot">
        {/* Header */}
        <div className="chatbot-header">
          <div className="chatbot-avatar-ring">
            <span style={{ fontSize: '26px' }}>👩‍⚕️</span>
          </div>
          <div style={{ flex: 1 }}>
            <div className="chatbot-name">Dr. Medie</div>
            <div className="chatbot-status">
              <span className="online-dot" />
              AI Health Companion • Always Online
            </div>
          </div>
          <button onClick={() => setChatbotOpen(false)} style={{ color: 'rgba(255,255,255,0.8)', padding: '4px' }}>
            <X size={18} />
          </button>
        </div>

        {/* Messages */}
        <div className="chatbot-messages">
          {messages.map(msg => (
            <div key={msg.id} className={`chat-message ${msg.role}`}>
              {msg.role === 'bot' && (
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--primary-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                  👩‍⚕️
                </div>
              )}
              <div>
                <div className={`msg-bubble ${msg.role}`} style={{ whiteSpace: 'pre-line' }}>
                  {renderText(msg.text)}
                </div>
                <div className="msg-time">{msg.time}</div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="chat-message bot">
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--primary-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>
                👩‍⚕️
              </div>
              <div className="msg-bubble bot">
                <div className="typing-dots">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        {messages.length < 3 && (
          <div className="chat-suggestions">
            {SUGGESTIONS.map(s => (
              <button key={s} className="suggestion-chip" onClick={() => sendMessage(s)}>
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="chat-input-row">
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder={isListening ? '🎤 Listening...' : 'Ask Dr. Medie...'}
            id="chatbot-input"
            aria-label="Type your health question"
          />
          <button
            className="icon-btn"
            onClick={startVoice}
            title="Voice input"
            style={{ background: isListening ? 'var(--primary-bg)' : undefined }}
            id="chatbot-mic-btn"
          >
            <Mic size={16} color={isListening ? 'var(--primary)' : undefined} />
          </button>
          <button className="chat-send-btn" onClick={() => sendMessage()} id="chatbot-send-btn" aria-label="Send message">
            <Send size={16} />
          </button>
        </div>
      </div>

      {/* FAB */}
      <div className="chatbot-fab">
        <button
          id="chatbot-minimize-btn"
          className="chatbot-bubble-trigger"
          onClick={() => setChatbotOpen(false)}
          title="Minimize chat"
          aria-label="Minimize chatbot"
        >
          <Minimize2 size={20} color="white" />
        </button>
      </div>
    </>
  );
}
