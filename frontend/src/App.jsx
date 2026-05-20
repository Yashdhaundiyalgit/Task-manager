import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProjectForm from "./pages/ProjectForm";
import Tasks from "./pages/Tasks";
import TaskForm from "./pages/TaskForm";
import TaskDetail from "./pages/TaskDetail";
import AdminTeam from "./pages/AdminTeam";
import AdminOverview from "./pages/AdminOverview";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3200,
            className: "font-sans shadow-xl",
            style: {
              fontSize: "14px",
              fontWeight: 600,
              borderRadius: "14px",
              padding: "14px 18px",
              background: "rgba(255,255,255,0.95)",
              border: "1px solid rgba(0,0,0,0.06)",
              boxShadow: "0 12px 40px rgba(15, 23, 42, 0.12)",
            },
          }}
        />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/projects" element={<Projects />} />
            <Route
              path="/projects/new"
              element={
                <AdminRoute>
                  <ProjectForm />
                </AdminRoute>
              }
            />
            <Route path="/tasks" element={<Tasks />} />
            <Route
              path="/tasks/new"
              element={
                <AdminRoute>
                  <TaskForm />
                </AdminRoute>
              }
            />
            <Route path="/tasks/:id" element={<TaskDetail />} />

            {/* Admin-only routes */}
            <Route
              path="/admin/team"
              element={
                <AdminRoute>
                  <AdminTeam />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/overview"
              element={
                <AdminRoute>
                  <AdminOverview />
                </AdminRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
