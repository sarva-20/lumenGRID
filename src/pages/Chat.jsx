import { useState, useRef, useEffect } from 'react';
import { postChat } from '../api/api';

const Chat = () => {
  const [history, setHistory] = useState([
    { sender: 'bot', text: 'LumenGrid Diagnostic Protocol Initialized. How may I assist you, operator?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endOfMessagesRef = useRef(null);

  const scrollToBottom = () => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history, loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setHistory(prev => [...prev, { sender: 'user', text: userMessage }]);
    setLoading(true);

    try {
      const response = await postChat(userMessage);
      setHistory(prev => [...prev, { sender: 'bot', text: response.answer }]);
    } catch (err) {
      setHistory(prev => [...prev, { sender: 'bot', text: 'ERROR: COMMUNICATION LINK FAILURE.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-container">
      <h2 className="mb-2">OPERATOR TERMINAL LINK</h2>
      
      <div className="chat-history">
        {history.map((msg, idx) => (
          <div key={idx} className={`chat-bubble ${msg.sender}`}>
            <strong style={{ display: 'block', fontSize: '0.8rem', color: msg.sender === 'user' ? 'var(--primary)' : 'var(--text-muted)' }}>
              {msg.sender === 'user' ? 'OPERATOR' : 'SYSTEM_AI'}
            </strong>
            {msg.text}
          </div>
        ))}
        {loading && (
          <div className="chat-bubble bot text-muted" style={{ fontStyle: 'italic' }}>
            Processing query...
          </div>
        )}
        <div ref={endOfMessagesRef} />
      </div>

      <form onSubmit={handleSubmit} className="chat-input-area">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter query or command directive..."
          className="chat-input"
          disabled={loading}
          autoFocus
        />
        <button type="submit" disabled={loading || !input.trim()}>
          TRANSMIT
        </button>
      </form>
    </div>
  );
};

export default Chat;
