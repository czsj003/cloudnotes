import {
  StrictMode,
} from "react";
import {
  createRoot,
} from "react-dom/client";
import {
  BrowserRouter,
} from "react-router-dom";

import App from "./App";
import {
  AppErrorBoundary,
} from "./components/common/AppErrorBoundary";
import {
  RouteAnnouncer,
} from "./components/common/RouteAnnouncer";
import {
  ToastViewport,
} from "./components/common/ToastViewport";
import {
  AuthProvider,
} from "./context/AuthContext";

import "./index.css";

const rootElement =
  document.getElementById(
    "root",
  );

if (!rootElement) {
  throw new Error(
    "Unable to find the React root element",
  );
}

createRoot(
  rootElement,
).render(
  <StrictMode>
    <AppErrorBoundary>
      <BrowserRouter>
        <RouteAnnouncer />

        <ToastViewport />

        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </AppErrorBoundary>
  </StrictMode>,
);