
import { useEffect, useState } from "react";
import "./ProgressTracking.css";

function ProgressTracking({ token }) {
  const [progress, setProgress] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    inProgressTasks: 0,
    progressPercentage: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const response = await fetch("http://localhost:3000/api/progress", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error("Failed to load progress");
        }

        const data = await response.json();
        setProgress(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchProgress();
    } else {
      setError("Please log in to view progress.");
      setLoading(false);
    }
  }, [token]);

  if (loading) return <p>Loading progress...</p>;
  if (error) return <p>{error}</p>;

  return (
    <section className="progress-container">
      <h2>Progress Tracking</h2>

      <div className="progress-cards">
        <div className="progress-card">
          <h3>Total Tasks</h3>
          <p>{progress.totalTasks}</p>
        </div>

        <div className="progress-card">
          <h3>Completed</h3>
          <p>{progress.completedTasks}</p>
        </div>

        <div className="progress-card">
          <h3>Pending</h3>
          <p>{progress.pendingTasks}</p>
        </div>

        <div className="progress-card">
          <h3>In Progress</h3>
          <p>{progress.inProgressTasks}</p>
        </div>
      </div>

      <div className="overall-progress">
        <h3>Overall Progress</h3>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progress.progressPercentage}%` }}
          />
        </div>
        <p>{progress.progressPercentage}% completed</p>
      </div>
    </section>
  );
}

export default ProgressTracking;
