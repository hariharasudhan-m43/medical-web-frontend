// src/components/Chat/socket.js
import { io } from "socket.io-client";

let socket = null;

/**
 * initSocket - always creates or returns a working socket instance
 * and auto-joins the correct user room so message:notice works.
 */
export function initSocket({ token } = {}) {
  const savedToken = token || localStorage.getItem("token");

  if (!socket) {
    socket = io("http://localhost:5000", {
      autoConnect: !!savedToken,
      auth: savedToken ? { token: savedToken } : {},
      transports: ["websocket", "polling"],
    });

    /* ---- REQUIRED: JOIN USER PRIVATE ROOM ---- */
    socket.on("connect", () => {
      try {
        const payload = JSON.parse(
          atob(savedToken.split(".")[1])
        ); // decode JWT
        const userId = payload.id;
        if (userId) {
          socket.emit("joinUser", userId);
        }
      } catch (e) {
        console.warn("Socket user join failed:", e);
      }
    });

    socket.on("connect_error", (err) => {
      console.warn("Socket connect_error:", err?.message || err);
    });
  }

  return socket;
}

export function getSocket() {
  return socket;
}
