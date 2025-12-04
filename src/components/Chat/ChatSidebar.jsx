// src/components/Chat/ChatSidebar.jsx
import React from "react";
import "./chat.css";

export default function ChatSidebar({
  conversations,
  activeConversationId,
  onSelectConversation,
  onStartConversation,
  loading,
}) {
  return (
    <aside className="chat-sidebar">
      <div className="chat-sidebar-header">
        <h3>Messages</h3>
      </div>

      <div className="chat-conversations">
        {loading && <div className="chat-empty">Loading…</div>}

        {!loading && conversations.length === 0 && (
          <div className="chat-empty">No conversations yet</div>
        )}

        {conversations.map((c) => {
          const last = c.lastMessage;
          const name = c.otherName;

          return (
            <button
              key={c.conversationId}
              className={`chat-conv ${
                activeConversationId === c.conversationId ? "active" : ""
              }`}
              onClick={() => onSelectConversation(c)}
            >
              <div className="conv-left">
                <div className="conv-avatar">
                  {name?.charAt(0)?.toUpperCase()}
                </div>

                <div className="conv-meta">
                  <div className="conv-title">{name}</div>

                  <div className="conv-last">
                    {last?.text ? last.text.slice(0, 40) : "No messages yet"}
                  </div>
                </div>
              </div>

              <div className="conv-right">
                {c.unreadCount > 0 && (
                  <span className="conv-unread">{c.unreadCount}</span>
                )}

                <div className="conv-time">
                  {last?.createdAt
                    ? new Date(last.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : ""}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="chat-sidebar-footer">
        <button className="btn-primary" onClick={onStartConversation}>
          + New
        </button>
      </div>
    </aside>
  );
}
