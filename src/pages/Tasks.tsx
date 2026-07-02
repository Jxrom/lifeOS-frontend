import { useEffect, useState } from "react";

interface Task {
  id: string;
  title: string;
  is_done: boolean;
  due_date: string;
}

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDueDate, setEditDueDate] = useState("");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/tasks/read", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Failed to load tasks");
          return;
        }

        setTasks(data);
      } catch (err) {
        setError("Something went wrong");
      }
    };

    fetchTasks();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/tasks/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, dueDate }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create task");
        return;
      }

      setTasks((prev) => [...prev, data]);
      setTitle("");
      setDueDate("");
    } catch (err) {
      setError("Something went wrong");
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:5000/api/tasks/update/${editingId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ title: editTitle, dueDate: editDueDate }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to update task");
        return;
      }

      setTasks((prev) =>
        prev.map((task) => (task.id === editingId ? data : task)),
      );
      setTitle("");
      setDueDate("");
      setEditingId(null);
    } catch (err) {
      setError("Something went wrong");
    }
  };

  const handleDelete = async (id: string) => {
    setError("");

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:5000/api/tasks/delete/${id}`, // How I can pinpoint the selected deleted item
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to delete task");
        return;
      }

      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (err) {
      setError("Something went wrong");
    }
  };

  const handleMarkAsDone = async (id: string) => {
    setError("");

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:5000/api/tasks/markAsDone/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to update task");
        return;
      }

      setTasks((prev) => prev.map((task) => (task.id === id ? data : task)));
    } catch (err) {
      setError("Something went wrong");
    }
  };

  const startEditing = (task: Task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDueDate(task.due_date.slice(0, 10)); // format for <input type="date">
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center gap-6 py-10">
      <h1 className="text-2xl font-bold">TO DO LIST</h1>

      <form onSubmit={handleCreate} className="w-full max-w-md flex gap-2">
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 flex-1"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2"
        />
        <button
          type="submit"
          className="bg-gray-900 text-white rounded px-3 py-2"
        >
          Add
        </button>
      </form>

      {error && <p className="text-red-600">{error}</p>}

      <div className="w-full max-w-md flex flex-col gap-3">
        {tasks.map((task) =>
          editingId === task.id ? (
            <div
              key={task.id}
              className="border border-gray-200 rounded-lg shadow-sm p-4 flex flex-col gap-2"
            >
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2"
              />
              <input
                type="date"
                value={editDueDate}
                onChange={(e) => setEditDueDate(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleUpdate}
                  className="bg-gray-900 text-white rounded px-3 py-2 flex-1"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={cancelEditing}
                  className="border border-gray-300 rounded px-3 py-2 flex-1"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div
              key={task.id}
              className="border border-gray-200 rounded-lg shadow-sm p-4 flex items-center justify-between"
            >
              <div>
                <p
                  className={`font-medium ${task.is_done ? "line-through text-gray-400" : ""}`}
                >
                  {task.title}
                </p>
                <p className="text-sm text-gray-500">
                  Due {new Date(task.due_date).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={task.is_done}
                  onChange={() => handleMarkAsDone(task.id)}
                />
                <button
                  onClick={() => startEditing(task)}
                  className="text-sm text-blue-600"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(task.id)}
                  className="text-sm text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
