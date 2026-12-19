import { useEffect, useMemo, useState } from "react";
import "./styles.css";
import TodoItem from "./TodoItem";
import EditForm from "./EditForm";
import Alert from "./components/Alert";
import {
  getDb,
  getAllTodos,
  addTodo,
  updateTodoText,
  toggleTodoDone,
  deleteTodo,
} from "./database";
import TodoStats from "./components/TodoStats";
import TodoForm from "./TodoForm";

import {
  Button,
  TextField,
  Box,
  Typography,
  Modal,
  CssBaseline,
  useMediaQuery,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  color: "text.primary",
  border: "1px solid",
  borderColor: "divider",
  borderRadius: 2,
  boxShadow: 24,
  p: 4,
};

export default function App() {
  const prefersDarkMode = useMediaQuery("(prefers-color-scheme: dark)");

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: prefersDarkMode ? "dark" : "light",
        },
      }),
    [prefersDarkMode]
  );

  const [db, setDb] = useState(null);
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentTodo, setCurrentTodo] = useState({});
  const [msg, setMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [id, setId] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [isOpen, setModalOpen] = useState(false);
  const [view, setView] = useState("dashboard"); // 'dashboard' | 'pending' | 'completed'

  useEffect(() => {
    async function init() {
      const database = await getDb();
      setDb(database);
      setTodos(getAllTodos(database));
      setLoading(false);
    }
    init();
  }, []);

  function handleAddTodo(newTodo) {
    if (!db) return;
    setTodos(addTodo(db, newTodo.title, newTodo.deadline));
    setModalOpen(false);
  }

  function handleEditInputChange(e) {
    const { name, value } = e.target;
    if (name === "deadline") {
      setCurrentTodo((prev) => ({ ...prev, deadline: value }));
    } else {
      setCurrentTodo((prev) => ({ ...prev, text: value }));
    }
  }

  function handleEditFormSubmit(e) {
    e.preventDefault();
    setTodos(
      updateTodoText(
        db,
        currentTodo.id,
        currentTodo.text,
        currentTodo.deadline ?? null
      )
    );
    setIsEditing(false);
  }

  function handleDeleteClick(id, todo) {
    setOpen(true);
    setMessage(todo.text);
    setId(id);
  }

  function handleToggleDone(id) {
    setTodos(toggleTodoDone(db, id));
  }

  function handleEditClick(todo) {
    setIsEditing(true);
    setCurrentTodo({ ...todo });
  }

  function taskDelete(id) {
    setTodos(deleteTodo(db, id));
    setOpen(false);
  }

  function handleSearchChange(e) {
    setSearchQuery(e.target.value);
  }

  function handleCardClick(type) {
    setView(type);
  }

  function handleBackClick() {
    setView("dashboard");
  }

  function handleAddClick() {
    setIsEditing(false);
    setModalOpen(true);
  }

  if (loading) {
    return <div className="App">Loading…</div>;
  }

  const visibleTodos = todos
    .filter((t) => (view === "pending" ? !t.done : t.done))
    .filter((t) =>
      t.text.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div className="App app-layout">
        {view === "dashboard" && (
          <TodoStats todos={todos} onSelect={handleCardClick} />
        )}

        {view !== "dashboard" && (
          <div className="main-content">
            <button className="back-button" onClick={handleBackClick}>
              ← Back to dashboard
            </button>

            <h2>{view === "pending" ? "Pending Todos" : "Completed Todos"}</h2>

            <TextField
              label="Search tasks"
              variant="outlined"
              size="small"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search by task text…"
              style={{ marginBottom: "1rem", width: "100%" }}
            />

            {isEditing ? (
              <EditForm
                currentTodo={currentTodo}
                setIsEditing={setIsEditing}
                onEditInputChange={handleEditInputChange}
                onEditFormSubmit={handleEditFormSubmit}
              />
            ) : (
              view === "pending" && (
                <Button
                  variant="contained"
                  onClick={handleAddClick}
                  sx={{ mb: 2 }}
                >
                  + Add Task
                </Button>
              )
            )}

            <Modal
              open={isOpen}
              onClose={() => setModalOpen(false)}
              aria-labelledby="modal-modal-title"
              aria-describedby="modal-modal-description"
            >
              <Box sx={style}>
                <Typography
                  id="modal-modal-title"
                  variant="h6"
                  component="h2"
                  sx={{ mb: 2 }}
                >
                  {!isEditing ? "Add Task" : "Update Task"}
                </Typography>

                <TodoForm onAddTodo={handleAddTodo} />
              </Box>
            </Modal>

            <ul className="todo-list">
              {visibleTodos.length === 0 ? (
                <li className="no-results">No tasks match your search.</li>
              ) : (
                visibleTodos.map((todo) => (
                  <TodoItem
                    key={todo.id}
                    todo={todo}
                    onEditClick={handleEditClick}
                    onDeleteClick={(id) => handleDeleteClick(id, todo)}
                    onToggleDone={handleToggleDone}
                  />
                ))
              )}
            </ul>

            <Alert
              isOpen={open}
              isDelete={() => taskDelete(id)}
              message={msg}
              isClose={() => setOpen(false)}
            />
          </div>
        )}
      </div>
    </ThemeProvider>
  );
}