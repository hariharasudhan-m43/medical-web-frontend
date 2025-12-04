// frontend/src/components/Chatbot.jsx
import React, { useState } from "react";
import api from "../api";

export default function Chatbot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const sendMessage = async () => {
    if (!input) return;
    setMessages([...messages, { sender: "user", text: input }]);
    try {
      const res = await api.post("/chatbot", { message: input });
      setMessages(prev => [...prev, { sender: "ai", text: res.data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { sender: "ai", text: "Error communicating with AI." }]);
    }
    setInput("");
  };

  return (
    <div className="chatbot">
      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={m.sender}>{m.text}</div>
        ))}
      </div>
      <input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask me..." />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
}
