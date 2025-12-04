import React, { useState, useRef, useEffect, useContext } from "react";
import { AuthContext } from "../../AuthContext";
import api from "../../api";
import "./PatientChatbot.css";

export default function PatientChatbot() {
  const { auth } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const chatEndRef = useRef(null);

  // Fetch chatbot sessions on mount
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get("/chatbot/history", {
          headers: { Authorization: `Bearer ${auth?.token}` },
        });
        setHistory(res.data || []);
      } catch (err) {
        console.error("Failed to fetch history:", err);
      }
    };
    fetchHistory();
  }, [auth]);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Send message
  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { sender: "user", text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await api.post(
        "/chatbot",
        { message: input, sessionId: currentSessionId },
        { headers: { Authorization: `Bearer ${auth?.token}` } }
      );

      const botMsg = { sender: "bot", text: res.data.message };
      setMessages(prev => [...prev, botMsg]);

      // Update sessionId if new
      if (!currentSessionId) setCurrentSessionId(res.data.sessionId);

      // Update history
      setHistory(prev => {
        const existingIndex = prev.findIndex(h => h._id === res.data.sessionId);
        if (existingIndex !== -1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            messages: [...updated[existingIndex].messages, userMsg, botMsg],
          };
          return updated;
        } else {
          return [
            { _id: res.data.sessionId, messages: [userMsg, botMsg], createdAt: new Date() },
            ...prev,
          ];
        }
      });
    } catch (err) {
      console.error("Chatbot error:", err);
      const errorMsg = { sender: "bot", text: err.response?.data?.message || "Failed to get response" };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Delete session
  const handleDelete = async (id) => {
    try {
      await api.delete(`/chatbot/history/${id}`, {
        headers: { Authorization: `Bearer ${auth?.token}` },
      });
      setHistory(prev => prev.filter(item => item._id !== id));
      if (currentSessionId === id) {
        setCurrentSessionId(null);
        setMessages([]);
      }
    } catch (err) {
      console.error("Failed to delete session:", err);
    }
  };

  return (
    <div className="dashboard-wrapper">
      <main className="admin-main">
        <h1>Patient Chatbot</h1>

        {/* Chat Window */}
        <div className="chat-window">
          {messages.map((msg, idx) => (
            <div key={idx} className={`chat-message ${msg.sender === "bot" ? "bot" : "user"}`}>
              {msg.text}
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="chat-input-wrapper">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={loading ? "Waiting for response..." : "Type your message..."}
            onKeyDown={(e) => e.key === "Enter" && !loading && handleSend()}
            disabled={loading}
          />
          <button onClick={handleSend} disabled={loading || !input.trim()}>
            {loading ? "..." : "Send"}
          </button>
        </div>

        {/* Chat History */}
        <h2 style={{ marginTop: 20 }}>Chat History</h2>
        {history.length === 0 && <p>No previous chat sessions.</p>}
        {history.map(item => {
          if (!item || !item._id || !item.messages) return null;
          const createdAt = item.createdAt ? new Date(item.createdAt).toLocaleString() : "Unknown Date";

          return (
            <div key={item._id} className="history-box">
              <div
                className="history-header"
                onClick={(e) => {
                  e.currentTarget.nextSibling?.classList.toggle("expanded");
                }}
              >
                <span>{createdAt}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(item._id);
                  }}
                >
                  Delete
                </button>
              </div>
              <div className="history-content">
                {item.messages.map((m, idx) => (
                  <div key={idx} className={`chat-message ${m.sender}`}>
                    <strong>{m.sender === "bot" ? "Bot:" : "You:"}</strong> {m.text || ""}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </main>
    </div>
  );
}
