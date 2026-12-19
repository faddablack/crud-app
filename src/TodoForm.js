import { useState } from "react";

function TodoForm({ onAddTodo }) {
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");

  // Optional: prevents picking dates before today
  const today = new Date().toISOString().split("T")[0];

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle || !deadline) return;

    onAddTodo({
      id: Date.now(),
      title: trimmedTitle,
      deadline, // format: "YYYY-MM-DD"
      completed: false,
    });

    setTitle("");
    setDeadline("");
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="todo-title">Task</label>
        <input
          id="todo-title"
          type="text"
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="todo-deadline">Deadline</label>
        <input
          id="todo-deadline"
          type="date"
          min={today}
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          required
        />
      </div>

      <button type="submit" className="submit-btn">
        Add Task
      </button>
    </form>
  );
}

export default TodoForm;