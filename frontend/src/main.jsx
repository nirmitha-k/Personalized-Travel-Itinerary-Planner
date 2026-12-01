import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth";
import Layout from "./components/Layout";
import Landing from "./pages/Landing";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import Plan from "./pages/Plan";
import Trip from "./pages/Trip";
import Explore from "./pages/Explore";
import Saved from "./pages/Saved";
import History from "./pages/History";
import "./styles.css";

function Private({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return <p className="center">Loading…</p>;
  return user ? children : <Navigate to="/login" replace />;
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/app" element={<Private><Layout /></Private>}>
            <Route index element={<Dashboard />} />
            <Route path="plan" element={<Plan />} />
            <Route path="trips/:id" element={<Trip />} />
            <Route path="explore" element={<Explore />} />
            <Route path="saved" element={<Saved />} />
            <Route path="history" element={<History />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
