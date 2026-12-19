import { Button } from "@mui/material";

export default function EditForm({
  currentTodo,
  setIsEditing,
  onEditInputChange,
  onEditFormSubmit,
}) {
  return (
    <form onSubmit={onEditFormSubmit} className="todo-form">
      <h2>Edit Todo</h2>

      <div className="form-group">
        <label htmlFor="updateTodo">Update todo: </label>
        <input
          id="updateTodo"
          name="updateTodo"
          type="text"
          placeholder="Update todo"
          value={currentTodo.text || ""}
          onChange={onEditInputChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="updateDeadline">Deadline: </label>
        <input
          id="updateDeadline"
          name="deadline"
          type="date"
          value={currentTodo.deadline || ""}
          onChange={(e) =>
            onEditInputChange({
              ...e,
              target: {
                ...e.target,
                name: "deadline",
                value: e.target.value,
              },
            })
          }
        />
      </div>

      <Button variant="outlined" size="small" type="submit">
        Update
      </Button>
      <Button type="button" onClick={() => setIsEditing(false)}>
        Cancel
      </Button>
    </form>
  );
}