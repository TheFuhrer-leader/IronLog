
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { supabase } from "../lib/supabase";
import "./Progress.css";

function Progress({ onNavigate }) {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProgress() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("workouts")
        .select("workout_date")
        .order("workout_date", { ascending: true });

      if (error) {
        setError("Could not load progress: " + error.message);
        setLoading(false);
        return;
      }

      const today = new Date();

const monday = new Date(today);
monday.setHours(0, 0, 0, 0);
monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));

const lastSevenDays = [];

for (let i = 0; i < 7; i++) {
  const date = new Date(monday);
  date.setDate(monday.getDate() + i);

        const dateKey = [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, "0"),
          String(date.getDate()).padStart(2, "0"),
        ].join("-");

        const count = (data || []).filter(
  (workout) =>
    String(workout.workout_date).slice(0, 10) === dateKey
).length;

        lastSevenDays.push({
          day: date.toLocaleDateString("en-US", {
            weekday: "short",
          }),
          sessions: count,
        });
      }

      setChartData(lastSevenDays);
      setLoading(false);
    }

    fetchProgress();
  }, []);

  return (
    <main className="progress-page">
      <button
        type="button"
        className="back-button"
        onClick={() => onNavigate("dashboard")}
      >
        ← Back to Dashboard
      </button>

      <div className="progress-heading">
        <h1>Training Progress</h1>
        <p>Review your workout activity over the last seven days.</p>
      </div>

      <section className="progress-chart-card">
        <div className="progress-chart-heading">
          <div>
            <h2>Weekly Workout Activity</h2>
            <p>Number of training sessions per day</p>
          </div>
        </div>

        {error && <p className="progress-error">{error}</p>}

        {loading ? (
          <p>Loading your progress...</p>
        ) : (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 10, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  stroke="#393020"
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="day"
                  stroke="#999388"
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  stroke="#999388"
                  tickLine={false}
                  axisLine={false}
                />

                <Tooltip
  contentStyle={{
    backgroundColor: "#141414",
    border: "1px solid #62502d",
    borderRadius: "8px",
    color: "#f2f0eb",
  }}
  labelStyle={{ color: "#e5c477" }}
  itemStyle={{ color: "#e5c477" }}
/>

                <Bar
                  dataKey="sessions"
                  name="Workouts"
                  fill="#c9a44c"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </main>
  );
}

export default Progress;
