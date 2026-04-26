import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Emergency from "./pages/Emergency";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import IncidentHistory from "./pages/IncidentHistory";
import SystemStatus from "./pages/SystemStatus";
import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";

/**
 * Sidebar.jsx already renders a spacer <div> that matches
 * the sidebar width, so the <main> must NOT add any marginLeft
 * to avoid the double-offset white-space gap.
 */
function ProtectedLayout({ children }) {
  return (
    <div style={{
      display: "flex",
      minHeight: "100vh",
      background: "#020912",
    }}>
      <Sidebar />
      <main style={{
        flex: 1,
        minWidth: 0,
        background: "#020912",
      }}>
        {children}
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/"              element={<ProtectedRoute><ProtectedLayout><Landing /></ProtectedLayout></ProtectedRoute>} />
      <Route path="/emergency"     element={<ProtectedRoute><ProtectedLayout><Emergency /></ProtectedLayout></ProtectedRoute>} />
      <Route path="/dashboard"     element={<ProtectedRoute><ProtectedLayout><Dashboard /></ProtectedLayout></ProtectedRoute>} />
      <Route path="/history"       element={<ProtectedRoute><ProtectedLayout><IncidentHistory /></ProtectedLayout></ProtectedRoute>} />
      <Route path="/system-status" element={<ProtectedRoute><ProtectedLayout><SystemStatus /></ProtectedLayout></ProtectedRoute>} />
    </Routes>
  );
}

export default App;