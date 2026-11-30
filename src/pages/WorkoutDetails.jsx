
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import "./WorkoutDetails.css";

function WorkoutDetails({ user, onNavigate }) {
  const [workouts, setWorkouts] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [entries, setEntries] = useState([]);

  const [workoutId, setWorkoutId] = useState("");
  const [exerciseId, setExerciseId] = useState("");
  const [sets, setSets] = useState("3");
  const [reps, setReps] = useState("10");
  const [weight, setWeight] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function fetchData() {
    const [workoutResult, exerciseResult, entryResult] =
      await Promise.all([
        supabase
          .from("workouts")
          .select("id, name, workout_date")
          .order("workout_date", { ascending: false }),

        supabase
          .from("exercises")
          .select("id, name, muscle_group")
          .order("name"),

        supabase
          .from("workout_entries")
          .select(`
            id,
            workout_id,
            exercise_id,
            sets,
            reps,
            weight,
            notes,
            workouts(name),
            exercises(name)
          `)
          .order("created_at", { ascending: false }),
      ]);

    if (workoutResult.error) {
      setMessage("Error loading workouts: " + workoutResult.error.message);
      return;
    }

    if (exerciseResult.error) {
      setMessage("Error loading exercises: " + exerciseResult.error.message);
      return;
    }

    if (entryResult.error) {
      setMessage("Error loading entries: " + entryResult.error.message);
      return;
    }

    setWorkouts(workoutResult.data || []);
    setExercises(exerciseResult.data || []);
    setEntries(entryResult.data || []);
  }

  useEffect(() => {
    fetchData();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!workoutId || !exerciseId) {
      setMessage("Please select a workout and exercise.");
      return;
    }

    setLoading(true);
    setMessage("");

    const { error } = await supabase
      .from("workout_entries")
      .insert([
        {
          workout_id: workoutId,
          exercise_id: exerciseId,
          sets: Number(sets),
          reps: Number(reps),
          weight: Number(weight || 0),
          notes,
        },
      ]);

    setLoading(false);

    if (error) {
      setMessage("Error saving exercise: " + error.message);
      return;
    }

    setMessage("Exercise added to workout successfully!");

    setExerciseId("");
    setSets("3");
    setReps("10");
    setWeight("");
    setNotes("");

    await fetchData();
  }

  async function handleDelete(entryId) {
    const confirmed = window.confirm(
      "Remove this exercise from the workout?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("workout_entries")
      .delete()
      .eq("id", entryId);

    if (error) {
      setMessage("Error removing exercise: " + error.message);
      return;
    }

    setMessage("Exercise removed successfully!");
    await fetchData();
  }

  return (
    <main className="details-page">
      <button
        type="button"
        className="back-button"
        onClick={() => onNavigate("dashboard")}
      >
        ← Back to Dashboard
      </button>

      <div className="details-heading">
        <h1>Workout Details</h1>
        <p>Add exercises and record your training performance.</p>
      </div>

      <form className="details-form" onSubmit={handleSubmit}>
        <h2>Add Exercise to Workout</h2>

        <label>Select Workout</label>
        <select
          value={workoutId}
          onChange={(event) => setWorkoutId(event.target.value)}
          required
        >
          <option value="">Choose a workout</option>
          {workouts.map((workout) => (
            <option key={workout.id} value={workout.id}>
              {workout.name} — {workout.workout_date}
            </option>
          ))}
        </select>

        <label>Select Exercise</label>
        <select
          value={exerciseId}
          onChange={(event) => setExerciseId(event.target.value)}
          required
        >
          <option value="">Choose an exercise</option>
          {exercises.map((exercise) => (
            <option key={exercise.id} value={exercise.id}>
              {exercise.name} — {exercise.muscle_group}
            </option>
          ))}
        </select>

        <div className="details-input-grid">
          <div>
            <label>Sets</label>
            <input
              type="number"
              min="1"
              value={sets}
              onChange={(event) => setSets(event.target.value)}
              required
            />
          </div>

          <div>
            <label>Reps</label>
            <input
              type="number"
              min="1"
              value={reps}
              onChange={(event) => setReps(event.target.value)}
              required
            />
          </div>

          <div>
            <label>Weight (lb)</label>
            <input
              type="number"
              min="0"
              step="0.5"
              placeholder="Example: 80"
              value={weight}
              onChange={(event) => setWeight(event.target.value)}
            />
          </div>
        </div>

        <label>Notes</label>
        <textarea
          rows="3"
          placeholder="Example: Last set was difficult."
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />

        {message && <p className="details-message">{message}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Add Exercise"}
        </button>
      </form>

      <section className="entries-section">
        <div className="entries-heading">
          <h2>Recorded Exercises</h2>
          <span>{entries.length} entries</span>
        </div>

        {entries.length === 0 ? (
          <p className="empty-entries">
            No exercises have been added to workouts yet.
          </p>
        ) : (
          <div className="entries-list">
            {entries.map((entry) => (
              <div className="entry-card" key={entry.id}>
                <div className="entry-card-header">
                  <div>
                    <h3>{entry.exercises?.name || "Unknown exercise"}</h3>
                    <span>
                      {entry.workouts?.name || "Unknown workout"}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="entry-delete-button"
                    onClick={() => handleDelete(entry.id)}
                  >
                    Remove
                  </button>
                </div>

                <div className="entry-stats">
                  <span>{entry.sets} sets</span>
                  <span>{entry.reps} reps</span>
                  <span>{entry.weight} lb</span>
                </div>

                {entry.notes && (
                  <p className="entry-notes">{entry.notes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default WorkoutDetails;
