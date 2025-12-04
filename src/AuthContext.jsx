// src/AuthContext.jsx
import React, { createContext, useState } from "react";

export const AuthContext = createContext();

// Parse JWT safely (no external lib). Returns payload object or null.
function parseJwt(token) {
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const payload = parts[1];
    const decoded = JSON.parse(decodeURIComponent(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
        .split("")
        .map(function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    ));
    return decoded;
  } catch (e) {
    console.error("parseJwt error", e);
    return null;
  }
}

const resolveUserId = (userOrTokenPayload) => {
  if (!userOrTokenPayload) return null;
  // if passed user object
  if (typeof userOrTokenPayload === "object") {
    return userOrTokenPayload._id || userOrTokenPayload.id || userOrTokenPayload.userId || null;
  }
  return null;
};

export const AuthProvider = ({ children }) => {
  const storedToken = localStorage.getItem("token") || null;
  const storedRole = localStorage.getItem("role") || null;

  // attempt to parse stored user JSON
  let storedUser = null;
  try {
    const raw = localStorage.getItem("user");
    if (raw && raw !== "undefined" && raw !== "null") {
      storedUser = JSON.parse(raw);
    }
  } catch {
    storedUser = null;
  }

  // if storedUser missing, try to decode token payload to get id/role
  let tokenPayload = null;
  if (!storedUser && storedToken) {
    tokenPayload = parseJwt(storedToken);
  }

  const initialUser = storedUser || (tokenPayload ? tokenPayload.user || tokenPayload : null);

  const initialUserId = resolveUserId(initialUser) || (tokenPayload && (tokenPayload.id || tokenPayload._id)) || null;

  const [auth, setAuth] = useState({
    token: storedToken,
    role: storedRole || (tokenPayload && tokenPayload.role) || null,
    user: initialUser,
    doctorId: (storedRole === "Doctor" || (tokenPayload && tokenPayload.role === "Doctor")) ? initialUserId : null,
    patientId: (storedRole === "Patient" || (tokenPayload && tokenPayload.role === "Patient")) ? initialUserId : null,
  });

  // login expects object: { token, role, user } — server login route should return these
  const login = ({ token, role, user }) => {
    if (token) localStorage.setItem("token", token);
    if (role) localStorage.setItem("role", role);
    if (user) localStorage.setItem("user", JSON.stringify(user));
    else localStorage.removeItem("user");

    // derive id from user or token
    let userId = null;
    if (user) userId = resolveUserId(user);
    if (!userId && token) {
      const payload = parseJwt(token);
      userId = payload?.id || payload?._id || payload?.userId || null;
      // If payload contains a nested "user" object, try that too
      if (!userId && payload?.user) userId = payload.user._id || payload.user.id || null;
    }

    setAuth({
      token: token || null,
      role: role || null,
      user: user || (token ? (parseJwt(token)?.user || null) : null),
      doctorId: role === "Doctor" ? userId : null,
      patientId: role === "Patient" ? userId : null,
    });
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    setAuth({
      token: null,
      role: null,
      user: null,
      doctorId: null,
      patientId: null,
    });
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
