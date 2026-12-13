
import { openDB } from "idb";
import { supabase } from "./supabase";

const DB_NAME = "ironlog-offline";
const DB_VERSION = 6;

const dbPromise = openDB(DB_NAME, DB_VERSION, {
  upgrade(db) {
    if (!db.objectStoreNames.contains("workouts")) {
  db.createObjectStore("workouts", {
    keyPath: "id",
  });
}
// Store cached workout entries
if (!db.objectStoreNames.contains("workoutEntries")) {
  db.createObjectStore("workoutEntries", {
    keyPath: "id",
  });
}

// Store cached exercises
if (!db.objectStoreNames.contains("exercises")) {
  db.createObjectStore("exercises", {
    keyPath: "id",
  });
}

    if (!db.objectStoreNames.contains("pendingChanges")) {
      db.createObjectStore("pendingChanges", {
        keyPath: "id",
        autoIncrement: true,
      });
    }

    // Store cached dashboard information
    if (!db.objectStoreNames.contains("dashboardData")) {
      db.createObjectStore("dashboardData", {
        keyPath: "userId",
      });
    }
  },
});

// Get locally saved workouts for a specific user.
export async function getLocalWorkouts(userId) {
  const db = await dbPromise;
  const workouts = await db.getAll("workouts");

  return workouts.filter(
    (workout) => workout.user_id === userId
  );
}

// Save a workout locally.
export async function saveLocalWorkout(workout) {
  const db = await dbPromise;
  await db.put("workouts", workout);
}

// Save multiple workouts locally.
export async function saveLocalWorkouts(workouts) {
  const db = await dbPromise;
  const tx = db.transaction("workouts", "readwrite");

  for (const workout of workouts) {
    await tx.store.put(workout);
  }

  await tx.done;
}

// Delete a locally saved workout.
export async function deleteLocalWorkout(workoutId) {
  const db = await dbPromise;
  await db.delete("workouts", workoutId);
}

// Add an operation to the synchronization queue.
export async function queueChange(change) {
  const db = await dbPromise;
  await db.add("pendingChanges", {
    ...change,
    createdAt: new Date().toISOString(),
  });
}

// Retrieve all pending operations.
export async function getPendingChanges() {
  const db = await dbPromise;
  return db.getAll("pendingChanges");
}

// Remove an operation after successful synchronization.
export async function removePendingChange(changeId) {
  const db = await dbPromise;
  await db.delete("pendingChanges", changeId);
}

// Synchronize queued workout changes with Supabase.
// Synchronize queued workout and workout-entry changes with Supabase.
export async function syncPendingChanges(userId) {
  const changes = await getPendingChanges();

  for (const change of changes) {
    if (change.userId !== userId) {
      continue;
    }

    let result;

    // Handle workout-entry changes
    if (change.entity === "workoutEntry") {
      if (change.operation === "insert") {
        result = await supabase
          .from("workout_entries")
          .upsert(change.entry, { onConflict: "id" });
      }

      if (change.operation === "delete") {
        result = await supabase
          .from("workout_entries")
          .delete()
          .eq("id", change.entryId);
      }
    } else {
      // Handle existing workout changes
      if (change.operation === "insert") {
        result = await supabase
          .from("workouts")
          .upsert(change.workout, { onConflict: "id" });
      }

      if (change.operation === "update") {
        result = await supabase
          .from("workouts")
          .update(change.workout)
          .eq("id", change.workout.id)
          .eq("user_id", userId);
      }

      if (change.operation === "delete") {
        result = await supabase
          .from("workouts")
          .delete()
          .eq("id", change.workoutId)
          .eq("user_id", userId);
      }
    }

    if (result?.error) {
  console.error("Pending synchronization failed:", {
    change,
    error: result.error,
  });

  return {
    success: false,
    error: result.error.message,
  };
}

    await removePendingChange(change.id);
  }

  return { success: true };
}

// Save cached dashboard entries.
export async function saveDashboardEntries(userId, entries) {
  const db = await dbPromise;

  await db.put("dashboardData", {
    userId,
    entries,
  });
}

// Retrieve cached dashboard entries.
export async function getDashboardEntries(userId) {
  const db = await dbPromise;

  const data = await db.get("dashboardData", userId);

  return data?.entries || [];
}
// Save exercises locally.
export async function saveLocalExercises(exercises) {
  const db = await dbPromise;
  const tx = db.transaction("exercises", "readwrite");

  await tx.store.clear();

  for (const exercise of exercises) {
    await tx.store.put(exercise);
  }

  await tx.done;
}

// Retrieve locally saved exercises.
export async function getLocalExercises() {
  const db = await dbPromise;
  return db.getAll("exercises");
}
// Save workout entries locally.
export async function saveLocalWorkoutEntries(entries) {
  const db = await dbPromise;
  const tx = db.transaction("workoutEntries", "readwrite");

  await tx.store.clear();

  for (const entry of entries) {
    await tx.store.put(entry);
  }

  await tx.done;
}

// Retrieve locally saved workout entries.
export async function getLocalWorkoutEntries() {
  const db = await dbPromise;
  return db.getAll("workoutEntries");
}
// Save one workout entry locally.
export async function saveLocalWorkoutEntry(entry) {
  const db = await dbPromise;
  await db.put("workoutEntries", entry);
}

// Delete one workout entry locally.
export async function deleteLocalWorkoutEntry(entryId) {
  const db = await dbPromise;
  await db.delete("workoutEntries", entryId);
}