import { useEffect, useState } from "react";

import {
  Activity,
  BarChart3,
  CalendarDays,
  Dumbbell,
  LayoutDashboard,
  Settings,
  Clock3,
  Plus,
  TrendingUp,
  Menu,
  LogOut,
} from "lucide-react";

import { supabase } from "./lib/supabase";
import {
  getLocalWorkouts,
  saveLocalWorkouts,
  saveDashboardEntries,
  getDashboardEntries,
} from "./lib/offlineStorage";
import "./App.css";

function Dashboard({ onLogout, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [workouts, setWorkouts] = useState([]);
  const [totalSets, setTotalSets] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  
useEffect(() => {
  async function fetchDashboardData() {
    setLoading(true);
    setError("");

    try {
      // Identify the currently logged-in user
      const {
  data: { session },
  error: authError,
} = await supabase.auth.getSession();

const user = session?.user;

if (authError || !user) {
  setError("Unable to identify your account.");
  setLoading(false);
  return;
}

      if (authError || !user) {
        setError("Unable to identify your account.");
        setLoading(false);
        return;
      }

      // Load cached data first
      const [localWorkouts, localEntries] = await Promise.all([
        getLocalWorkouts(user.id),
        getDashboardEntries(user.id),
      ]);
      console.log("Dashboard user ID:", user.id);
console.log("Local workouts:", localWorkouts);

      setWorkouts(localWorkouts);

      const localSets = localEntries.reduce(
        (total, entry) => total + Number(entry.sets || 0),
        0
      );

      setTotalSets(localSets);

      // If offline, use the cached information
      if (!navigator.onLine) {
        setError("Offline mode: showing saved dashboard data.");
        setLoading(false);
        return;
      }

      // Retrieve fresh data from Supabase
      const [workoutResult, entryResult] = await Promise.all([
        supabase
          .from("workouts")
          .select("id, name, workout_date, duration_minutes, user_id")
          .eq("user_id", user.id)
          .order("workout_date", { ascending: false }),

        supabase
          .from("workout_entries")
          .select("workout_id, sets"),
      ]);

      if (workoutResult.error || entryResult.error) {
        setError("Connection unavailable. Showing saved dashboard data.");
        setLoading(false);
        return;
      }

      const freshWorkouts = workoutResult.data || [];
      const freshEntries = entryResult.data || [];
      console.log("Supabase workout result:", workoutResult);
console.log("Supabase workout data:", freshWorkouts);
console.log("Supabase workout error:", workoutResult.error);

      // Update local storage with fresh information
      await saveLocalWorkouts(freshWorkouts);
      await saveDashboardEntries(user.id, freshEntries);

      // Update the Dashboard
      setWorkouts(freshWorkouts);

      const freshSets = freshEntries.reduce(
        (total, entry) => total + Number(entry.sets || 0),
        0
      );

      setTotalSets(freshSets);
    } catch (error) {
      console.error("Dashboard loading failed:", error);
      setError("Unable to load dashboard data. Showing saved information.");
    } finally {
      setLoading(false);
    }
  }

  fetchDashboardData();
}, []);


  function getLocalDate(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  function getDateLabel(dateString) {
    const workoutDate = getLocalDate(dateString);
    const today = new Date();

    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const isSameDay = (first, second) =>
      first.getFullYear() === second.getFullYear() &&
      first.getMonth() === second.getMonth() &&
      first.getDate() === second.getDate();

    if (isSameDay(workoutDate, today)) return "Today";
    if (isSameDay(workoutDate, yesterday)) return "Yesterday";

    return workoutDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }

  const now = new Date();

  // Find the Monday of the current week.
  const startOfWeek = new Date(now);
  startOfWeek.setHours(0, 0, 0, 0);
  startOfWeek.setDate(
    now.getDate() - ((now.getDay() + 6) % 7)
  );

  const thisWeekWorkouts = workouts.filter((workout) => {
    const date = getLocalDate(workout.workout_date);
    return date >= startOfWeek && date <= now;
  });

  const totalMinutes = workouts.reduce(
    (total, workout) => total + Number(workout.duration_minutes || 0),
    0
  );

  const totalHours = (totalMinutes / 60).toFixed(1);
  const weeklyGoal = 5;
  const weeklyProgress = Math.min(
    (thisWeekWorkouts.length / weeklyGoal) * 100,
    100
  );

  const recentWorkouts = workouts.slice(0, 3);

  return (
    <div className="app-layout">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Dumbbell size={22} />
          </div>
          <div>
            <h2>IronLog</h2>
            <span>TRAINING TRACKER</span>
          </div>
        </div>

        <div className="nav-label">MENU</div>

        <nav className="navigation">
          <button
            type="button"
            className="nav-item active"
            onClick={() => onNavigate("dashboard")}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button
            type="button"
            className="nav-item"
            onClick={() => onNavigate("workouts")}
          >
            <CalendarDays size={19} />
            Workouts
          </button>

          <button
            type="button"
            className="nav-item"
            onClick={() => onNavigate("exercises")}
          >
            <Dumbbell size={19} />
            Exercise Library
          </button>

          <button
            type="button"
            className="nav-item"
            onClick={() => onNavigate("details")}
          >
            <Activity size={19} />
            Workout Details
          </button>

          <button
  type="button"
  className="nav-item"
  onClick={() => onNavigate("progress")}
>
  <BarChart3 size={19} />
  Progress
</button>
        </nav>

        <div className="sidebar-bottom">
          <a className="nav-item" href="#settings">
            <Settings size={19} />
            Settings
          </a>

          <div className="profile">
  <div className="avatar">C</div>
  <div>
    <strong>My Account</strong>
    <span>Personal Training</span>
  </div>
</div>

<button
  type="button"
  className="nav-item logout-button"
  onClick={onLogout}
>
  <LogOut size={19} />
  Sign Out
</button>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <button
  className="mobile-menu"
  type="button"
  aria-label="Toggle navigation menu"
  aria-expanded={menuOpen}
  onClick={() => setMenuOpen(!menuOpen)}
>
  <Menu size={22} />
</button>

          <div>
            <span className="breadcrumb">Workspace / Dashboard</span>
            <h1>Dashboard</h1>
          </div>

          <div className="topbar-right">
            <span className="today-label">Training overview</span>
            <div className="avatar top-avatar">C</div>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <p className="eyebrow">YOUR TRAINING, YOUR PROGRESS</p>
            <h2>Welcome back.</h2>
            <p className="welcome-description">
              Keep showing up. The results will follow.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={() => onNavigate("workouts")}
          >
            <Plus size={18} />
            Log Workout
          </button>
        </section>

        {error && <p className="details-message">{error}</p>}

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-heading">
              <span>Total Workouts</span>
              <Activity size={19} />
            </div>
            <strong className="stat-number">
              {loading ? "..." : workouts.length}
            </strong>
            <span className="stat-note">Sessions recorded</span>
          </div>

          <div className="stat-card">
            <div className="stat-heading">
              <span>This Week</span>
              <CalendarDays size={19} />
            </div>
            <strong className="stat-number">
              {loading ? "..." : thisWeekWorkouts.length}
            </strong>
            <span className="stat-note">Training sessions</span>
          </div>

          <div className="stat-card">
            <div className="stat-heading">
              <span>Training Time</span>
              <Clock3 size={19} />
            </div>
            <strong className="stat-number">
              {loading ? "..." : totalHours} <small>hrs</small>
            </strong>
            <span className="stat-note">Total time recorded</span>
          </div>

          <div className="stat-card">
            <div className="stat-heading">
              <span>Recorded Sets</span>
              <TrendingUp size={19} />
            </div>
            <strong className="stat-number">
              {loading ? "..." : totalSets}
            </strong>
            <span className="stat-note">Sets logged</span>
          </div>
        </section>

        <section className="dashboard-grid">
          <div className="panel recent-panel">
            <div className="panel-header">
              <div>
                <h3>Recent Workouts</h3>
                <p>Your latest training sessions</p>
              </div>
              <button
                type="button"
                className="text-link"
                onClick={() => onNavigate("workouts")}
              >
                View all
              </button>
            </div>

            <div className="workout-list">
              {loading ? (
                <p>Loading workouts...</p>
              ) : recentWorkouts.length === 0 ? (
                <p>No workouts recorded yet. Log your first workout to get started.</p>
              ) : (
                recentWorkouts.map((workout) => (
                  <div className="workout-row" key={workout.id}>
                    <div className="workout-icon">
                      <Dumbbell size={20} />
                    </div>

                    <div className="workout-info">
                      <strong>{workout.name}</strong>
                      <span>{getDateLabel(workout.workout_date)}</span>
                    </div>

                    <span className="workout-duration">
                      {workout.duration_minutes || 0} min
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="panel weekly-panel" id="progress">
            <div className="panel-header">
              <div>
                <h3>Weekly Activity</h3>
                <p>Training sessions this week</p>
              </div>
            </div>

            <div className="weekly-number">
              <strong>
                {loading ? "..." : thisWeekWorkouts.length}
              </strong>
              <span>of {weeklyGoal} planned sessions</span>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${weeklyProgress}%` }}
              ></div>
            </div>

            <p className="progress-caption">
              {loading
                ? "Calculating your weekly activity..."
                : thisWeekWorkouts.length >= weeklyGoal
                ? "You've reached your weekly training goal."
                : `${weeklyGoal - thisWeekWorkouts.length} more sessions to reach your weekly goal.`}
            </p>
          </div>
        </section>

        <footer className="footer">
          IronLog · Personal Workout Tracker
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;