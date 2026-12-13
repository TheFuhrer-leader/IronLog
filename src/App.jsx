import Progress from "./pages/Progress";
import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import WorkoutDetails from "./pages/WorkoutDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Workouts from "./pages/Workouts";
import Exercises from "./pages/Exercises";
import Dashboard from "./Dashboard";

function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState("dashboard");

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error("Session error:", error.message);
      }

      setUser(data?.session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <p style={{ padding: "30px" }}>Loading IronLog...</p>;
  }

  if (user) {
    if (currentPage === "workouts") {
      return (
  <Workouts
    user={user}
    onNavigate={setCurrentPage}
  />
);
    }

    if (currentPage === "exercises") {
      return (
  <Exercises
    user={user}
    onNavigate={setCurrentPage}
  />
);
    }
if (currentPage === "details") {
  return (
    <WorkoutDetails
      user={user}
      onNavigate={setCurrentPage}
    />
  );
}
if (currentPage === "progress") {
  return <Progress user={user} onNavigate={setCurrentPage} />;
}
    return (
      <Dashboard
        onLogout={() => supabase.auth.signOut()}
        onNavigate={setCurrentPage}
      />
    );
  }

  if (authMode === "register") {
    return (
      <Register
        onRegister={setUser}
        onSwitchToLogin={() => setAuthMode("login")}
      />
    );
  }

  return (
    <Login
      onLogin={setUser}
      onSwitchToRegister={() => setAuthMode("register")}
    />
  );
}

export default App;
