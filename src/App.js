import { useEffect, useState } from "react";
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
import TodoStats from './components/TodoStats';
import { Button, TextField } from "@mui/material";
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Modal from '@mui/material/Modal';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

export default function App() {
  const [db, setDb] = useState(null);
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [todo, setTodo] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [currentTodo, setCurrentTodo] = useState({});
  const [msg, setMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [id, setId] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [isOpen, setModalOpen] = useState(false);
  const [isClose, setModalClose] = useState(true);
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'pending' | 'completed'

  useEffect(() => {
    async function init() {
      const database = await getDb();
      setDb(database);
      setTodos(getAllTodos(database));
      setLoading(false);
    }
    init();
  }, []);

  function handleInputChange(e) {
    setTodo(e.target.value);
  }

  function handleEditInputChange(e) {
    setCurrentTodo({ ...currentTodo, text: e.target.value });
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    if (todo.trim() !== "") {
      setTodos(addTodo(db, todo.trim()));
    }
    setTodo("");
  }

  function handleEditFormSubmit(e) {
    e.preventDefault();
    // database.js stamps updated_at internally on every text update
    setTodos(updateTodoText(db, currentTodo.id, currentTodo.text));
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
    setView('dashboard');
  }

  function handleAddClick(){
   setModalOpen(true);

  }

  if (loading) {
    return <div className="App">Loading…</div>;
  }

  // Apply the pending/completed split first, then filter by the search query
  const visibleTodos = todos
    .filter((t) => (view === 'pending' ? !t.done : t.done))
    .filter((t) =>
      t.text.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

  return (
    <div className="App app-layout">
      {view === 'dashboard' && <TodoStats todos={todos} onSelect={handleCardClick} />}

      {view !== 'dashboard' && (
        <div className="main-content">
          <button className="back-button" onClick={handleBackClick}>
            ← Back to dashboard
          </button>

          <h2>{view === 'pending' ? 'Pending Todos' : 'Completed Todos'}</h2>

          <TextField
            label="Search tasks"
            variant="outlined"
            size="small"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search by task text…"
            style={{ marginBottom: '1rem', width: '100%' }}
          />

          {isEditing ? (
            <EditForm
              currentTodo={currentTodo}
              setIsEditing={setIsEditing}
              onEditInputChange={handleEditInputChange}
              onEditFormSubmit={handleEditFormSubmit}
            />
          ) : (
            view === 'pending' && (
              <form onSubmit={handleFormSubmit}>
                <label htmlFor="todo">Add todo: </label>
                <input
                  name="todo"
                  type="text"
                  placeholder="Create a new todo"
                  value={todo}
                  onChange={handleInputChange}
                />
                <Button variant="text" onClick={() => handleAddClick()} type="submit">Add</Button>
               {/* 
               //this is the old implememntation
               <Button variant="text" type="submit">Add</Button>*/}
              </form>
            )
          )}

          <>
          <Modal
          open={isOpen}
          onClose={() => setModalOpen(false)}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
          >
          <Box sx={style}>
              <Typography id="modal-modal-title" variant="h6" component="h2">
              {!isEditing ?  'Add Task' : 'Update Task'}
              </Typography>
              <Typography id="modal-modal-description" sx={{ mt: 2 }}>
              <ol>
                <li>Place task Add Form here</li>
                <li>Add date picker for the task deadline/to be completed date here</li>
                </ol>
              </Typography>
          </Box>
          </Modal>
          </>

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
  );
}