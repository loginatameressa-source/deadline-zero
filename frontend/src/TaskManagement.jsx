
import { useEffect, useState } from "react";

function TaskManagement({ token }) {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchTasks = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/tasks", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("Failed to load tasks");
      }

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (token) {
      fetchTasks();
    }
  }, [token]);

  const createTask = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:3000/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title, description })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create task");
      }

      setTitle("");
      setDescription("");
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (taskId, assignmentStatus) => {
    try {
      const response = await fetch(
        `http://localhost:3000/api/tasks/${taskId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ assignmentStatus })
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update task status");
      }

      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section style={{ margin: "30px 0", textAlign: "left" }}>
      <h2>Task Management</h2>

      <form onSubmit={createTask}>
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <textarea
          placeholder="Task description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create Task"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <h3>My Tasks</h3>

      {tasks.length === 0 ? (
        <p>No tasks yet. Create your first task!</p>
      ) : (
        tasks.map((task) => (
          <div
            key={task._id}
            style={{
              padding: "15px",
              margin: "12px 0",
              border: "1px solid #ddd",
              borderRadius: "8px"
            }}
          >
            <h3>{task.title}</h3>
            <p>{task.description}</p>

            <label>
              Status:{" "}
              <select
                value={task.assignmentStatus}
                onChange={(e) =>
                  updateStatus(task._id, e.target.value)
                }
              >
                <option value="Unassigned">Unassigned</option>
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </label>

            {task.completedAt && (
              <p>
                Completed:{" "}
                {new Date(task.completedAt).toLocaleDateString()}
              </p>
            )}
          </div>
        ))
      )}
    </section>
  );
}

export default TaskManagement;
