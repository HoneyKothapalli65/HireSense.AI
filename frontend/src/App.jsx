
import { useState } from "react";
import Login from "./Login";
import Register from "./Register";
import Dashboard from "./pages/Dashboard";

function App() {
  const [recruiter, setRecruiter] = useState(() => {
    const savedRecruiter = sessionStorage.getItem("recruiter");
    const token = sessionStorage.getItem("token");

    return savedRecruiter && token
      ? JSON.parse(savedRecruiter)
      : null;
  });

  const [showRegister, setShowRegister] = useState(false);

  const handleLogin = (recruiterData) => {
    setRecruiter(recruiterData);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("recruiter");
    setRecruiter(null);
    setShowRegister(false);
  };

  if (recruiter) {
    return (
      <Dashboard
        recruiter={recruiter}
        onLogout={handleLogout}
      />
    );
  }

  if (showRegister) {
    return (
      <Register
        onRegister={() => setShowRegister(false)}
        onSwitchToLogin={() => setShowRegister(false)}
      />
    );
  }

  return (
    <Login
      onLogin={handleLogin}
      onSwitchToRegister={() => setShowRegister(true)}
    />
  );
}

export default App;
