import express from "express";
import cors from "cors";
import pkg from "pg";

const { Pool } = pkg;

const app = express();
app.use(cors());
app.use(express.json());

// Configuración de la base de datos
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "tasks_db",
  password: "12345",
  port: 5432,
});

// Rutas
// Rutas
app.get("/tasks", async (req, res) => {
  try {
    // JOIN con categorías para obtener información completa
    const result = await pool.query(`
      SELECT t.*, c.name as category_name, c.color as category_color
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      ORDER BY t.id ASC
    `);
    
    // Transformar los datos para que coincidan con la interfaz
    const tasks = result.rows.map(row => ({
      id: row.id,
      title: row.title,
      description: row.description,
      done: row.done,
      category_id: row.category_id,
      category: row.category_name ? {
        id: row.category_id,
        name: row.category_name,
        color: row.category_color
      } : null
    }));
    
    res.json(tasks);
  } catch (error) {
    console.error("Error al obtener tareas:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/tasks", async (req, res) => {
  try {
    const { title, description, category_id } = req.body;
    const result = await pool.query(
      "INSERT INTO tasks (title, description, category_id) VALUES ($1, $2, $3) RETURNING *",
      [title, description, category_id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error al crear tarea:", error);
    res.status(500).json({ error: error.message });
  }
});

// Eliminar tarea por ID
app.delete("/tasks/:id", async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM tasks WHERE id = $1", [id]);
  res.json({ message: "Tarea eliminada" });
});

// Editar tarea por ID
app.put("/tasks/:id", async (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;

  const result = await pool.query(
    "UPDATE tasks SET title = $1, description = $2 WHERE id = $3 RETURNING *",
    [title, description, id]
  );

  res.json(result.rows[0]);
});


// Endpoint para toggle del campo done
app.put("/tasks/:id/toggle", async (req, res) => {
  try {
    const { id } = req.params;
    // Primero obtenemos la tarea actual
    const currentTask = await pool.query("SELECT * FROM tasks WHERE id = $1", [id]);
    
    if (currentTask.rows.length === 0) {
      return res.status(404).json({ error: "Tarea no encontrada" });
    }
    
    // Cambiamos el estado de done al opuesto
    const newDoneState = !currentTask.rows[0].done;
    
    // Actualizamos en la base de datos
    const result = await pool.query(
      "UPDATE tasks SET done = $1 WHERE id = $2 RETURNING *",
      [newDoneState, id]
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error al cambiar estado:", error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint para obtener categorías
app.get("/categories", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM categories ORDER BY name ASC");
    res.json(result.rows);
  } catch (error) {
    console.error("Error al obtener categorías:", error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint para búsqueda de tareas (opcional - para búsqueda en el servidor)
app.get("/tasks/search", async (req, res) => {
  try {
    const { q, category_id, done } = req.query;
    
    let query = `
      SELECT t.*, c.name as category_name, c.color as category_color
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 0;
    
    // Filtro por búsqueda en título
    if (q) {
      paramCount++;
      query += ` AND t.title ILIKE $${paramCount}`;
      params.push(`%${q}%`);
    }
    
    // Filtro por categoría
    if (category_id && category_id !== 'all') {
      paramCount++;
      query += ` AND t.category_id = $${paramCount}`;
      params.push(category_id);
    }
    
    // Filtro por estado
    if (done !== undefined) {
      paramCount++;
      query += ` AND t.done = $${paramCount}`;
      params.push(done === 'true');
    }
    
    query += ` ORDER BY t.id ASC`;
    
    const result = await pool.query(query, params);
    
    // Transformar los datos
    const tasks = result.rows.map(row => ({
      id: row.id,
      title: row.title,
      description: row.description,
      done: row.done,
      category_id: row.category_id,
      category: row.category_name ? {
        id: row.category_id,
        name: row.category_name,
        color: row.category_color
      } : null
    }));
    
    res.json(tasks);
  } catch (error) {
    console.error("Error en búsqueda:", error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(5000, () => console.log("Servidor en http://localhost:5000"));
