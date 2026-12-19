import { Box, Button, Card } from "@mui/material";
import Checkbox from "./components/Checkbox";

function formatTimestamp(value) {
  return new Date(value).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDeadline(dateStr) {
  if (!dateStr) return null;
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function TodoItem({
  todo,
  onEditClick,
  onDeleteClick,
  onToggleDone,
}) {
  const wasEdited =
    todo.updated_at && todo.updated_at !== todo.created_at;
  const formattedDeadline = formatDeadline(todo.deadline);

  return (
    <li>
      <Card variant="outlined" sx={{ maxWidth: 360, p: 1.5 }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
          <Checkbox checked={!!todo.done} onChange={() => onToggleDone(todo.id)} />
          <Box sx={{ flex: 1, textAlign: "left", paddingTop: "2px" }}>
            <div
              style={{
                textDecoration: todo.done ? "line-through" : "none",
              }}
            >
              {todo.text}
            </div>
            {formattedDeadline && (
              <div
                style={{
                  fontSize: "12px",
                  marginTop: "4px",
                  opacity: 0.85,
                }}
              >
                Due: {formattedDeadline}
              </div>
            )}
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              marginLeft: 1,
            }}
          >
            {todo.created_at && (
              <span
                style={{
                  fontSize: "11px",
                  color: "#9ca3af",
                  whiteSpace: "nowrap",
                }}
              >
                {formatTimestamp(todo.created_at)}
              </span>
            )}
            {wasEdited && (
              <span
                style={{
                  fontSize: "11px",
                  color: "#9ca3af",
                  fontStyle: "italic",
                  whiteSpace: "nowrap",
                }}
              >
                Edited {formatTimestamp(todo.updated_at)}
              </span>
            )}
          </Box>
        </Box>

        <Box sx={{ marginTop: "8px" }}>
          <Button size="small" variant="outlined" onClick={() => onEditClick(todo)}>
            Edit
          </Button>
          <Button
            size="small"
            variant="outlined"
            color="error"
            onClick={() => onDeleteClick(todo.id)}
            sx={{ ml: 1 }}
          >
            Delete
          </Button>
        </Box>
      </Card>
    </li>
  );
}