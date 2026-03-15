import { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Send, Mic, MicOff, RefreshCw } from 'lucide-react';
import { t } from '../i18n';

const SUGGESTIONS = [
  '👋 Hello Dr. Medie!',
  '📋 Show my last prescription',
  '💊 What medicines am I on?',
  '🧪 Show my latest blood test',
  '⏰ Check my reminders',
  '📊 Health summary',
  '❤️ Blood pressure advice',
  '🤒 Fever management',
];

const formatTime = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

export default function ChatbotScreen() {
  const { getChatbotResponse, user, language } = useApp();
  const [messages, setMessages] = useState([
    {
      id: 'init',
      role: 'bot',
      text: `🌟 Namaste! I'm **Dr. Medie**, your AI-powered health companion.\n\nI can help you with:\n• Your prescriptions & medicines\n• Lab report results\n• Medicine reminders\n• General health guidance\n\nWhat can I assist you with today, ${user?.name?.split(' ')[0] || 'there'}? 😊`,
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

  const sendMessage = async (text) => {
    const msgText = text || input.trim();
    if (!msgText) return;
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: msgText, time: formatTime() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);
    await new Promise(r => setTimeout(r, 700 + Math.random() * 600));
    const response = getChatbotResponse(msgText);
    setIsTyping(false);
    const botMsg = { id: `b-${Date.now()}`, role: 'bot', text: response, time: formatTime() };
    setMessages(prev => [...prev, botMsg]);
  };

  const startVoice = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Voice input is not supported in this browser. Try Chrome.');
      return;
    }
    if (isListening) { recognitionRef.current?.stop(); setIsListening(false); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      if (e.results[0].isFinal) {
        setIsListening(false);
        sendMessage(transcript);
      }
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
  };

  const clearChat = () => {
    setMessages([{
      id: 'init2',
      role: 'bot',
      text: `🔄 Chat cleared! Hi again, ${user?.name?.split(' ')[0] || 'there'}! How can I help you?`,
      time: formatTime(),
    }]);
  };

  const renderText = (text) => {
    const parts = text.split('**');
    return parts.map((part, i) => i % 2 === 0 ? part : <strong key={i}>{part}</strong>);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      {/* Chat header */}
      <div style={{ background: 'var(--gradient-primary)', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px', color: 'white', flexShrink: 0 }}>
        <div style={{ width: 44, height: 44, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', flexShrink: 0 }}>
          👩‍⚕️
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1rem' }}>{t(language, 'chatbot_title')}</div>
          <div style={{ fontSize: '0.75rem', opacity: 0.85, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#69f0ae', display: 'inline-block' }} />
            AI Health Companion • Always available
          </div>
        </div>
        <button style={{ color: 'rgba(255,255,255,0.8)', padding: '4px' }} onClick={clearChat} title={t(language, 'clear_chat')} id="clear-chat-btn">
          <RefreshCw size={18} />
        </button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {messages.map(msg => (
          <div key={msg.id} style={{ display: 'flex', gap: '8px', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row', animation: 'fadeInMsg 0.3s ease' }}>
            {msg.role === 'bot' && (
              <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--primary-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
                👩‍⚕️
              </div>
            )}
            <div style={{ maxWidth: '80%' }}>
              <div style={{
                padding: '12px 16px',
                borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                background: msg.role === 'user' ? 'var(--gradient-primary)' : 'var(--surface)',
                color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                fontSize: '0.875rem',
                lineHeight: 1.6,
                boxShadow: 'var(--shadow-card)',
                border: msg.role === 'bot' ? '1px solid var(--border-light)' : 'none',
                whiteSpace: 'pre-line',
              }}>
                {renderText(msg.text)}
              </div>
              <div style={{ fontSize: '0.67rem', color: 'var(--text-muted)', marginTop: '4px', textAlign: msg.role === 'user' ? 'right' : 'left' }}>
                {msg.time}
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--primary-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
              👩‍⚕️
            </div>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border-light)', borderRadius: '18px 18px 18px 4px', padding: '12px 16px', boxShadow: 'var(--shadow-card)' }}>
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
      {messages.length <= 2 && (
        <div style={{ padding: '8px 12px', borderTop: '1px solid var(--border-light)', flexShrink: 0 }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 600 }}>Suggested questions:</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {SUGGESTIONS.map(s => (
              <button key={s} className="suggestion-chip" onClick={() => sendMessage(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div style={{ padding: '10px 12px', borderTop: '1px solid var(--border-light)', display: 'flex', gap: '8px', flexShrink: 0, background: 'var(--surface)' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder={isListening ? t(language, 'chatbot_listening') : t(language, 'chatbot_placeholder')}
            id="chatbot-screen-input"
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 'var(--radius-full)',
              border: `2px solid ${isListening ? 'var(--primary)' : 'var(--border-light)'}`,
              background: 'var(--surface)',
              color: 'var(--text-primary)',
              fontSize: '0.875rem',
              outline: 'none',
              transition: 'all 0.2s',
            }}
          />
        </div>
        <button
          id="voice-btn"
          onClick={startVoice}
          title={isListening ? 'Stop listening' : 'Voice input'}
          style={{
            width: 40, height: 40,
            borderRadius: '50%',
            background: isListening ? 'var(--primary)' : 'var(--surface-2)',
            color: isListening ? 'white' : 'var(--text-secondary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: `1.5px solid ${isListening ? 'var(--primary)' : 'var(--border-light)'}`,
            animation: isListening ? 'pulse 1.2s infinite' : 'none',
            transition: 'all 0.2s',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          {isListening ? <MicOff size={16} /> : <Mic size={16} />}
        </button>
        <button
          id="send-msg-btn"
          onClick={() => sendMessage()}
          style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--gradient-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', cursor: 'pointer', flexShrink: 0 }}
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
