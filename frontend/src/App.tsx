import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import "./App.css";

import {
  AuthLayout,
} from "./components/layout/AuthLayout";
import {
  AppLayout,
} from "./components/layout/AppLayout";
import {
  DashboardPage,
} from "./pages/DashboardPage";
import {
  FileDetailPage,
} from "./pages/FileDetailPage";
import {
  FilesPage,
} from "./pages/FilesPage";
import {
  LoginPage,
} from "./pages/LoginPage";
import {
  NoteDetailPage,
} from "./pages/NoteDetailPage";
import {
  NotesPage,
} from "./pages/NotesPage";
import {
  NotFoundPage,
} from "./pages/NotFoundPage";
import {
  RegisterPage,
} from "./pages/RegisterPage";
import {
  ProtectedRoute,
} from "./routes/ProtectedRoute";
import {
  PublicOnlyRoute,
} from "./routes/PublicOnlyRoute";

export default function App() {
  return (
    <Routes>
      <Route
        element={
          <PublicOnlyRoute />
        }
      >
        <Route
          element={
            <AuthLayout />
          }
        >
          <Route
            path="/login"
            element={
              <LoginPage />
            }
          />

          <Route
            path="/register"
            element={
              <RegisterPage />
            }
          />
        </Route>
      </Route>

      <Route
        element={
          <ProtectedRoute />
        }
      >
        <Route
          element={
            <AppLayout />
          }
        >
          <Route
            path="/dashboard"
            element={
              <DashboardPage />
            }
          />

          <Route
            path="/notes"
            element={
              <NotesPage />
            }
          />

          <Route
            path="/notes/:id"
            element={
              <NoteDetailPage />
            }
          />

          <Route
            path="/files"
            element={
              <FilesPage />
            }
          />

          <Route
            path="/files/:id"
            element={
              <FileDetailPage />
            }
          />
        </Route>
      </Route>

      <Route
        path="/"
        element={
          <Navigate
            to="/dashboard"
            replace
          />
        }
      />

      <Route
        path="*"
        element={
          <NotFoundPage />
        }
      />
    </Routes>
  );
}