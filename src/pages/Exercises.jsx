
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  getLocalExercises,
  saveLocalExercises,
} from "../lib/offlineStorage";
import "./Exercises.css";

function Exercises({ user, onNavigate }) {
  const [exercises, setExercises] = useState([]);
  const [name, setName] = useState("");
  const [muscleGroup, setMuscleGroup] = useState("Chest");
  const [equipment, setEquipment] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterGroup, setFilterGroup] = useState("All");

  async function fetchExercises() {
  try {
    // Load locally saved exercises first
    const localExercises = await getLocalExercises();
    setExercises(localExercises);

    // If offline, use the local copy
    if (!navigator.onLine) {
      setMessage("Offline mode: showing saved exercises.");
      return;
    }

    // Retrieve fresh exercises from Supabase
    const { data, error } = await supabase
      .from("exercises")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      setMessage("Connection unavailable. Showing saved exercises.");
      return;
    }

    const freshExercises = data || [];

    // Update local storage
    await saveLocalExercises(freshExercises);
    setExercises(freshExercises);
    setMessage("");
  } catch (error) {
    console.error("Exercise loading failed:", error);
    setMessage("Unable to load exercises. Showing saved information.");
  }
}

    useEffect(() => {
    async function loadExercises() {
      await fetchExercises();
    }

    loadExercises();
  }, []);

  function resetForm() {
    setName("");
    setMuscleGroup("Chest");
    setEquipment("");
    setDescription("");
    setEditingId(null);
  }

  function handleEdit(exercise) {
    setEditingId(exercise.id);
    setName(exercise.name);
    setMuscleGroup(exercise.muscle_group);
    setEquipment(exercise.equipment || "");
    setDescription(exercise.description || "");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
  event.preventDefault();
  setMessage("");

  if (!name.trim()) {
    setMessage("Please enter an exercise name.");
    return;
  }

  if (!muscleGroup) {
    setMessage("Please select a muscle group.");
    return;
  }

  setLoading(true);

    const exerciseData = {
      name,
      muscle_group: muscleGroup,
      equipment,
      description,
    };

    let result;

    if (editingId) {
      result = await supabase
        .from("exercises")
        .update(exerciseData)
        .eq("id", editingId);
    } else {
      result = await supabase
        .from("exercises")
        .insert([{ ...exerciseData, user_id: user.id }]);
    }

    setLoading(false);

    if (result.error) {
      setMessage("Error saving exercise: " + result.error.message);
      return;
    }

    setMessage(
      editingId
        ? "Exercise updated successfully!"
        : "Exercise added successfully!"
    );

    resetForm();
    await fetchExercises();
  }

  async function handleDelete(exerciseId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this exercise?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("exercises")
      .delete()
      .eq("id", exerciseId);

    if (error) {
      setMessage("Error deleting exercise: " + error.message);
      return;
    }

    setMessage("Exercise deleted successfully!");
    await fetchExercises();
  }

  const filteredExercises = exercises.filter((exercise) => {
  const searchText = search.toLowerCase();

  const matchesSearch =
    exercise.name.toLowerCase().includes(searchText) ||
    exercise.muscle_group.toLowerCase().includes(searchText) ||
    (exercise.equipment || "").toLowerCase().includes(searchText);

  const matchesGroup =
    filterGroup === "All" ||
    exercise.muscle_group === filterGroup;

  return matchesSearch && matchesGroup;
});

  return (
    <main className="exercises-page">
        <button
  type="button"
  className="back-button"
  onClick={() => onNavigate("dashboard")}
>
  ← Back to Dashboard
</button>
      <div className="exercises-heading">
        <h1>Exercise Library</h1>
        <p>Build and manage your personal exercise collection.</p>
      </div>

      <form className="exercise-form" onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit Exercise" : "Add New Exercise"}</h2>

        <label>Exercise Name</label>
        <input
          type="text"
          placeholder="Example: Incline Dumbbell Press"
          value={name}
          onChange={(event) => setName(event.target.value)}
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

        <label>Equipment</label>
        <input
          type="text"
          placeholder="Example: Dumbbells"
          value={equipment}
          onChange={(event) => setEquipment(event.target.value)}
        />

        <label>Description</label>
        <textarea
          placeholder="Add notes about this exercise..."
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows="3"
        />

        {message && <p className="exercise-message">{message}</p>}

        <div className="exercise-form-actions">
          <button type="submit" disabled={loading}>
            {loading
              ? "Saving..."
              : editingId
              ? "Update Exercise"
              : "Add Exercise"}
          </button>

          {editingId && (
            <button
              type="button"
              className="cancel-button"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <section className="exercise-library">
        <div className="library-heading">
          <h2>Your Exercises</h2>
          <span>{filteredExercises.length} exercises</span>
        </div>

        <input
          className="exercise-search"
          type="text"
          placeholder="Search by name, muscle group, or equipment..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
  className="exercise-search"
  value={filterGroup}
  onChange={(event) => setFilterGroup(event.target.value)}
>
  <option value="All">All Muscle Groups</option>
  <option value="Chest">Chest</option>
  <option value="Back">Back</option>
  <option value="Shoulders">Shoulders</option>
  <option value="Arms">Arms</option>
  <option value="Legs">Legs</option>
  <option value="Abs">Abs</option>
  <option value="Full Body">Full Body</option>
</select>

        {filteredExercises.length === 0 ? (
          <p className="empty-exercises">
            No exercises found. Add your first exercise above.
          </p>
        ) : (
          <div className="exercise-list">
            {filteredExercises.map((exercise) => (
              <div className="exercise-card" key={exercise.id}>
                <div className="exercise-card-header">
                  <h3>{exercise.name}</h3>
                  <span className="exercise-tag">
                    {exercise.muscle_group}
                  </span>
                </div>

                <p className="exercise-equipment">
                  Equipment: {exercise.equipment || "Not specified"}
                </p>

                {exercise.description && (
                  <p className="exercise-description">
                    {exercise.description}
                  </p>
                )}

                <div className="exercise-actions">
                  <button
                    type="button"
                    className="edit-button"
                    onClick={() => handleEdit(exercise)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => handleDelete(exercise.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Exercises;
