
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import "./Workouts.css";

function Workouts({ user, onNavigate }) {
  const [name, setName] = useState("");
  const [workouts, setWorkouts] = useState([]);
  const [workoutDate, setWorkoutDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [muscleGroup, setMuscleGroup] = useState("Chest");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  async function fetchWorkouts() {
    const { data, error } = await supabase
      .from("workouts")
      .select("*")
      .order("workout_date", { ascending: false });

    if (error) {
      setMessage("Error loading workouts: " + error.message);
      return;
    }

    setWorkouts(data || []);
  }

  useEffect(() => {
    fetchWorkouts();
  }, []);
  function validateWorkout() {
  if (!name.trim()) {
    setMessage("Please enter a workout name.");
    return false;
  }

  if (!workoutDate) {
    setMessage("Please select a workout date.");
    return false;
  }

  if (!duration || Number(duration) <= 0) {
    setMessage("Workout duration must be greater than zero.");
    return false;
  }

  if (!Number.isInteger(Number(duration))) {
    setMessage("Workout duration must be a whole number.");
    return false;
  }

  return true;
}

  function handleEdit(workout) {
    setEditingId(workout.id);
    setName(workout.name);
    setWorkoutDate(workout.workout_date);
    setMuscleGroup(workout.muscle_group);
    setDuration(String(workout.duration_minutes));
    setNotes(workout.notes || "");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleUpdate(event) {
  event.preventDefault();
  setMessage("");

  if (!validateWorkout()) {
    return;
  }

  setLoading(true);
    setMessage("");

    const { error } = await supabase
      .from("workouts")
      .update({
        name,
        workout_date: workoutDate,
        muscle_group: muscleGroup,
        duration_minutes: Number(duration),
        notes,
      })
      .eq("id", editingId);

    setLoading(false);

    if (error) {
      setMessage("Error updating workout: " + error.message);
      return;
    }

    setMessage("Workout updated successfully!");
    setEditingId(null);

    setName("");
    setDuration("");
    setNotes("");

    await fetchWorkouts();
  }
  async function handleDelete(workoutId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this workout?"
  );

  if (!confirmed) {
    return;
  }

  const { error } = await supabase
    .from("workouts")
    .delete()
    .eq("id", workoutId);

  if (error) {
    setMessage("Error deleting workout: " + error.message);
    return;
  }

  setMessage("Workout deleted successfully!");

  await fetchWorkouts();
}

  async function handleSubmit(event) {
  event.preventDefault();
  setMessage("");

  if (!validateWorkout()) {
    return;
  }

  setLoading(true);
    setMessage("");

    const { error } = await supabase.from("workouts").insert([
      {
        user_id: user.id,
        name,
        workout_date: workoutDate,
        muscle_group: muscleGroup,
        duration_minutes: Number(duration),
        notes,
      },
    ]);

    setLoading(false);

    if (error) {
      setMessage("Error saving workout: " + error.message);
      return;
    }

    setMessage("Workout saved successfully!");

    await fetchWorkouts();

    setName("");
    setDuration("");
    setNotes("");
  }

  return (
    <main className="workouts-page">
        <button
  type="button"
  className="back-button"
  onClick={() => onNavigate("dashboard")}
>
  ← Back to Dashboard
</button>
      <div className="workouts-heading">
        <h1>Log a Workout</h1>
        <p>Record your training session and keep track of your progress.</p>
      </div>

      <form
  className="workout-form"
  onSubmit={editingId ? handleUpdate : handleSubmit}
>
        <label>Workout Name</label>
        <input
          type="text"
          placeholder="Example: Chest Day"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <label>Workout Date</label>
        <input
          type="date"
          value={workoutDate}
          onChange={(event) => setWorkoutDate(event.target.value)}
          required
        />

        <label>Muscle Group</label>
        <select
          value={muscleGroup}
          onChange={(event) => setMuscleGroup(event.target.value)}
        >
          <option>Chest</option>
          <option>Back</option>
          <option>Shoulders</option>
          <option>Arms</option>
          <option>Legs</option>
          <option>Abs</option>
          <option>Full Body</option>
        </select>

        <label>Duration (minutes)</label>
        <input
          type="number"
          min="1"
          placeholder="Example: 75"
          value={duration}
          onChange={(event) => setDuration(event.target.value)}
          required
        />

        <label>Notes</label>
        <textarea
          placeholder="How did your workout go?"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows="4"
        />

        {message && <p className="workout-message">{message}</p>}

        <button type="submit" disabled={loading}>
  {loading
    ? "Saving..."
    : editingId
    ? "Update Workout"
    : "Save Workout"}
</button>
      </form>

      <section className="workout-history">
        <div className="history-heading">
          <h2>Workout History</h2>
          <span>{workouts.length} workouts</span>
        </div>

        {workouts.length === 0 ? (
          <p className="empty-history">No workouts recorded yet.</p>
        ) : (
          <div className="workout-list">
            {workouts.map((workout) => (
              <div className="workout-card" key={workout.id}>
                <div className="workout-card-header">
  <h3>{workout.name}</h3>

  <div className="workout-card-actions">
    <span className="muscle-tag">
      {workout.muscle_group}
    </span>

    <button
      type="button"
      className="edit-button"
      onClick={() => handleEdit(workout)}
    >
      Edit
    </button>
    <button
  type="button"
  className="delete-button"
  onClick={() => handleDelete(workout.id)}
>
  Delete
</button>
  </div>
</div>

                <div className="workout-details">
                  <span>{workout.workout_date}</span>
                  <span>{workout.duration_minutes} minutes</span>
                </div>

                {workout.notes && (
                  <p className="workout-notes">{workout.notes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Workouts;
