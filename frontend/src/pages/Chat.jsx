import { useState, useRef, useEffect } from 'react';
import { postChat } from '../api/api';

const Chat = () => {
  const [history, setHistory] = useState([
    { sender: 'bot', text: 'LumenGrid AI is online. Ask about grid status, dispatch, and stress simulations.' }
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
      setHistory(prev => [...prev, { sender: 'bot', text: 'Connection issue. Please retry in a moment.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-page card">
      <h2 className="section-title page-title">LumenGrid AI</h2>
      
      <div className="chat-history">
        {history.map((msg, idx) => (
          <div key={idx} className={`chat-bubble ${msg.sender}`}>
            <strong className="chat-author">
              {msg.sender === 'user' ? 'You' : 'LumenGrid AI'}
            </strong>
            {msg.text}
          </div>
        ))}
        {loading && (
          <div className="chat-bubble bot text-muted chat-loading">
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
          placeholder="Ask about grid health, assets, or dispatch decisions"
          className="chat-input"
          disabled={loading}
          autoFocus
        />
        <button className="btn-amber send-btn" type="submit" disabled={loading || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
};

export default Chat;
