// src/components/Chat/ChatPage.jsx
import React, { useEffect, useState, useContext, useCallback } from "react";
import { AuthContext } from "../../AuthContext";
import api from "../../api";
import ChatSidebar from "./ChatSidebar";
import ChatWindow from "./ChatWindow";
import { initSocket } from "./socket";
import "./chat.css";

export default function ChatPage() {
  const { auth } = useContext(AuthContext);

  const currentUserId =
    auth?.user?._id ||
    auth?.user?.id ||
    auth?.patientId ||
    auth?.doctorId;

  const [conversations, setConversations] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(false);

  /* -----------------------------
      FETCH NAME (patient/doctor)
  ----------------------------- */
  const fetchName = async (id) => {
    if (!id) return "Unknown";

    // Try patient
    try {
      const res = await api.get(`/patients/${id}`);
      if (res?.data?.name) return res.data.name;
    } catch (_) {}

    // Try doctor
    try {
      const res = await api.get(`/doctors/profile/${id}`);
      if (res?.data?.name) return res.data.name;
    } catch (_) {}

    return `User-${String(id).slice(-4)}`;
  };

  /* -----------------------------
      LOAD ALL CONVERSATIONS
  ----------------------------- */
  const loadConversations = useCallback(async () => {
    try {
      setLoading(true);

      const res = await api.get("/messages/conversations");
      const rows = res.data || [];

      // Grab all IDs needing names
      const ids = [...new Set(rows.map((c) => String(c.otherUser)))];

      const nameMap = {};
      for (const id of ids) {
        nameMap[id] = await fetchName(id);
      }

      const formatted = rows.map((c) => ({
        ...c,
        otherName: nameMap[String(c.otherUser)],
      }));

      // sort by newest
      formatted.sort((a, b) => {
        const t1 = a.lastMessage?.createdAt
          ? new Date(a.lastMessage.createdAt).getTime()
          : a.lastApptAt
          ? new Date(a.lastApptAt).getTime()
          : 0;

        const t2 = b.lastMessage?.createdAt
          ? new Date(b.lastMessage.createdAt).getTime()
          : b.lastApptAt
          ? new Date(b.lastApptAt).getTime()
          : 0;

        return t2 - t1;
      });

      setConversations(formatted);
    } catch (err) {
      console.error("ChatPage load error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  /* -----------------------------
      INITIAL LOAD + SOCKET
  ----------------------------- */
  useEffect(() => {
    if (!currentUserId) return;

    loadConversations();
    const socket = initSocket();

    const refresh = () => loadConversations();
    socket.on("message:notice", refresh);
    socket.on("message", refresh);

    return () => {
      socket.off("message:notice", refresh);
      socket.off("message", refresh);
    };
  }, [currentUserId, loadConversations]);

  /* -----------------------------
      START NEW CONVERSATION
  ----------------------------- */
  const startConv = async () => {
    const otherId = window.prompt("Enter User ID:");
    if (!otherId) return;

    const convId = [String(currentUserId), String(otherId)].sort().join(":");

    const exists = conversations.find((c) => c.conversationId === convId);
    if (exists) {
      setActive(exists);
      return;
    }

    const name = await fetchName(otherId);

    const newConv = {
      conversationId: convId,
      otherUser: otherId,
      otherName: name,
      lastMessage: null,
      unreadCount: 0,
      fromAppointment: false,
    };

    setConversations((p) => [newConv, ...p]);
    setActive(newConv);
  };

  return (
    <div className="chat-page">
      <ChatSidebar
        conversations={conversations}
        activeConversationId={active?.conversationId}
        onSelectConversation={(c) => setActive(c)}
        onStartConversation={startConv}
        loading={loading}
      />

      <main className="chat-main">
        {active ? (
          <ChatWindow
            conversation={active}
            currentUserId={currentUserId}
            onClose={() => setActive(null)}
          />
        ) : (
          <div className="chat-placeholder">
            <h2>Select a conversation</h2>
            <p>Messages will appear here.</p>
          </div>
        )}
      </main>
    </div>
  );
}
