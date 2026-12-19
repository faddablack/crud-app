import initSqlJsLib from "sql.js";

const STORAGE_KEY = "todoDb";

let dbInstance = null;

export async function getDb() {
  if (dbInstance) return dbInstance;

  const SQL = await initSqlJsLib({
    locateFile: (file) => `/${file}`,
  });

  const saved = localStorage.getItem(STORAGE_KEY);

  dbInstance = saved
    ? new SQL.Database(new Uint8Array(JSON.parse(saved)))
    : new SQL.Database();

  dbInstance.run(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0,
      deadline TEXT,
      created_at TEXT,
      updated_at TEXT
    )
  `);

  // Check existing columns once after ensuring the table exists
  const columns = rowsToObjects(dbInstance.exec("PRAGMA table_info(todos)"));

  // Migration: add deadline to existing tables that predate this column
  const hasDeadline = columns.some((col) => col.name === "deadline");
  if (!hasDeadline) {
    dbInstance.run(`ALTER TABLE todos ADD COLUMN deadline TEXT`);
    persist(dbInstance);
  }

  // Migration: add created_at to existing tables that predate this column
  const hasCreatedAt = columns.some((col) => col.name === "created_at");
  if (!hasCreatedAt) {
    dbInstance.run(`ALTER TABLE todos ADD COLUMN created_at TEXT`);
    dbInstance.run(
      `UPDATE todos SET created_at = ? WHERE created_at IS NULL`,
      [new Date().toISOString()]
    );
    persist(dbInstance);
  }

  // Migration: add updated_at to existing tables that predate this column
  const hasUpdatedAt = columns.some((col) => col.name === "updated_at");
  if (!hasUpdatedAt) {
    dbInstance.run(`ALTER TABLE todos ADD COLUMN updated_at TEXT`);
    dbInstance.run(
      `UPDATE todos SET updated_at = created_at WHERE updated_at IS NULL`
    );
    persist(dbInstance);
  }

  return dbInstance;
}

export function persist(db) {
  const data = db.export();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(data)));
}

export function rowsToObjects(result) {
  if (!result.length) return [];
  const { columns, values } = result[0];
  return values.map((row) =>
    Object.fromEntries(columns.map((col, i) => [col, row[i]]))
  );
}

export function getAllTodos(db) {
  const result = db.exec(
    "SELECT id, text, done, deadline, created_at, updated_at FROM todos ORDER BY id"
  );
  return rowsToObjects(result).map((t) => ({ ...t, done: !!t.done }));
}

export function addTodo(db, text, deadline = null) {
  const now = new Date().toISOString();
  db.run(
    "INSERT INTO todos (text, done, deadline, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
    [text, 0, deadline || null, now, now]
  );
  persist(db);
  return getAllTodos(db);
}

export function updateTodoText(db, id, text, deadline = undefined) {
  const now = new Date().toISOString();
  if (deadline === undefined) {
    db.run("UPDATE todos SET text = ?, updated_at = ? WHERE id = ?", [
      text,
      now,
      id,
    ]);
  } else {
    db.run(
      "UPDATE todos SET text = ?, deadline = ?, updated_at = ? WHERE id = ?",
      [text, deadline || null, now, id]
    );
  }
  persist(db);
  return getAllTodos(db);
}

export function toggleTodoDone(db, id) {
  db.run(
    "UPDATE todos SET done = NOT done, updated_at = ? WHERE id = ?",
    [new Date().toISOString(), id]
  );
  persist(db);
  return getAllTodos(db);
}

export function deleteTodo(db, id) {
  db.run("DELETE FROM todos WHERE id = ?", [id]);
  persist(db);
  return getAllTodos(db);
}