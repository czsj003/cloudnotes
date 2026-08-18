import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { RouteAnnouncer } from "./components/common/RouteAnnouncer";
import { ToastViewport } from "./components/common/ToastViewport";
import { AuthProvider } from "./context/AuthContext";

import "./index.css";

createRoot(
  document.getElementById("root")!,
).render(
  <StrictMode>
    <BrowserRouter>
      <RouteAnnouncer />
      <ToastViewport />

      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
