import React, { useEffect, useRef, useState } from "react";
import api from "../../api";
import { initSocket } from "./socket";
import "./chat.css";

export default function ChatWindow({ conversation, currentUserId, onClose }) {
  const { conversationId, otherUser, otherName } = conversation;

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const listRef = useRef(null);

  /* ---------------------- LOAD MESSAGES ---------------------- */
  useEffect(() => {
    if (!conversationId) return;

    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        const res = await api.get(`/messages/${conversationId}`);
        if (!cancelled) setMessages(res.data || []);
      } catch (err) {
        console.error("Load messages error:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  /* ---------------------- SOCKET EVENTS ---------------------- */
 /* ---------------------- SOCKET EVENTS ---------------------- */
useEffect(() => {
  if (!conversationId) return;

  const socket = initSocket();
  socket.emit("joinConversation", conversationId);

  // ONLY listen to actual chat messages
  const handleIncoming = (msg) => {
    if (msg.conversationId === conversationId) {
      setMessages((prev) => [...prev, msg]);
    }
  };

  socket.on("message", handleIncoming);

  return () => {
    socket.emit("leaveConversation", conversationId);
    socket.off("message", handleIncoming);
  };
}, [conversationId]);

  /* ---------------------- AUTO SCROLL ---------------------- */
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight + 200;
    }
  }, [messages]);

  /* ---------------------- SEND MESSAGE ---------------------- */
  const sendMessage = () => {
    if (!text.trim()) return;

    const socket = initSocket();

    const parts = conversationId.split(":");
    const to = parts[0] === String(currentUserId) ? parts[1] : parts[0];

    // JUST SEND – DO NOT UPDATE STATE MANUALLY
    socket.emit("privateMessage", { to, text });

    setText("");
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  /* ---------------------- UI ---------------------- */
  return (
    <section className="chat-window">
      <header className="chat-window-header">
        <div className="chat-window-title">
          <div className="conv-avatar">
            {otherName?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <div className="conv-title">{otherName}</div>
            <div className="conv-sub">Direct messages</div>
          </div>
        </div>

        <button className="btn-ghost" onClick={onClose}>
          Close
        </button>
      </header>

      <div className="chat-messages" ref={listRef}>
        {loading && <div className="chat-loading">Loading…</div>}

        {!loading && messages.length === 0 && (
          <div className="chat-empty">No messages yet</div>
        )}

        {messages.map((m, i) => {
          const isMe = String(m.from) === String(currentUserId);
          return (
            <div key={i} className={`chat-msg ${isMe ? "me" : "them"}`}>
              <div className="chat-msg-bubble">
                <div className="chat-msg-text">{m.text}</div>
                <div className="chat-msg-time">
                  {new Date(m.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <footer className="chat-composer">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Write a message..."
        ></textarea>

        <button className="btn-primary" onClick={sendMessage}>
          Send
        </button>
      </footer>
    </section>
  );
}
