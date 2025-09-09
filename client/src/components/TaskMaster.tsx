import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";

// --- INTERFACES DE TIPOS --- //
// Mantén estas interfaces actualizadas con la estructura de tu API.
interface Category {
  id: number;
  name: string;
  color: string;
}

interface Task {
  id: number;
  title: string;
  description: string;
  done: boolean;
  category_id: number;
  category?: Category; // La categoría se puede unir desde el backend
}

// --- ICONOS SVG --- //
// Para mantener todo en un solo archivo, definimos los iconos como componentes de React.
const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
);

const EditIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
);

const SaveIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
);

const SearchIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
);


// --- COMPONENTE PRINCIPAL --- //
// Este componente reemplaza y combina TaskList.tsx y TaskForm.tsx.
// Para usarlo, simplemente importa TaskMaster en tu App.tsx principal.
export default function TaskMaster() {
  // --- ESTADOS DEL COMPONENTE --- //
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Estados para el formulario de nueva tarea
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newCategoryId, setNewCategoryId] = useState<number | string>("");

  // Estados para la edición de tareas
  const [editingTask, setEditingTask] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  // Estados para filtros y búsqueda
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
  
  const API_BASE_URL = "http://localhost:5000";

  // --- EFECTO PARA CARGAR DATOS INICIALES --- //
  useEffect(() => {
    const loadData = async () => {
      try {
        const [tasksRes, categoriesRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/tasks`),
          axios.get(`${API_BASE_URL}/categories`)
        ]);
        setTasks(tasksRes.data);
        setCategories(categoriesRes.data);
        if (categoriesRes.data.length > 0) {
          setNewCategoryId(categoriesRes.data[0].id); // Establece una categoría por defecto
        }
      } catch (error) {
        console.error("Error al cargar datos:", error);
        // Aquí podrías mostrar una notificación al usuario
      }
    };
    
    loadData();
  }, []);

  // --- MANEJADORES DE ACCIONES (CRUD) --- //
  
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCategoryId) {
        alert("El título y la categoría son obligatorios."); // Puedes reemplazar esto con un modal o notificación
        return;
    }
    try {
      const res = await axios.post(`${API_BASE_URL}/tasks`, {
        title: newTitle,
        description: newDescription,
        category_id: Number(newCategoryId),
      });
      // Actualizamos el estado de forma optimista para una UI más rápida
      setTasks([res.data, ...tasks]);
      // Limpiamos el formulario
      setNewTitle("");
      setNewDescription("");
    } catch (error) {
      console.error("Error al agregar la tarea:", error);
    }
  };

  const handleDeleteTask = async (id: number) => {
    // Confirmación del usuario antes de borrar
    // if (!window.confirm("¿Estás seguro de que quieres eliminar esta tarea?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/tasks/${id}`);
      setTasks(tasks.filter((t) => t.id !== id));
    } catch (error) {
      console.error("Error al eliminar la tarea:", error);
    }
  };

  const handleToggleDone = async (task: Task) => {
    try {
      const res = await axios.put(`${API_BASE_URL}/tasks/${task.id}/toggle`);
      setTasks(tasks.map((t) => (t.id === task.id ? res.data : t)));
    } catch (error) {
      console.error("Error al cambiar estado de la tarea:", error);
    }
  };
  
  const startEdit = (task: Task) => {
    setEditingTask(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description);
  };
  
  const cancelEdit = () => {
      setEditingTask(null);
      setEditTitle("");
      setEditDescription("");
  }

  const handleSaveEdit = async (id: number) => {
    try {
      const res = await axios.put(`${API_BASE_URL}/tasks/${id}`, {
        title: editTitle,
        description: editDescription,
      });
      setTasks(tasks.map((t) => (t.id === id ? res.data : t)));
      cancelEdit();
    } catch (error) {
      console.error("Error al guardar la tarea:", error);
    }
  };

  // --- LÓGICA DE FILTRADO --- //
  const filteredTasks = useMemo(() => {
    return tasks
      .filter(task => {
        if (filter === 'pending' && task.done) return false;
        if (filter === 'completed' && !task.done) return false;
        return true;
      })
      .filter(task => {
        if (selectedCategory !== 'all' && task.category_id !== selectedCategory) {
          return false;
        }
        return true;
      })
      .filter(task => {
        if (searchTerm && !task.title.toLowerCase().includes(searchTerm.toLowerCase())) {
          return false;
        }
        return true;
      });
  }, [tasks, filter, selectedCategory, searchTerm]);
  
  const statusCounts = useMemo(() => ({
      all: tasks.length,
      pending: tasks.filter(t => !t.done).length,
      completed: tasks.filter(t => t.done).length,
  }), [tasks]);

  // --- RENDERIZADO DEL COMPONENTE --- //
  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans p-4 sm:p-8" style={{backgroundImage: `radial-gradient(circle at top right, #4a00e0, transparent 40%), radial-gradient(circle at bottom left, #8e2de2, transparent 50%)`}}>
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-center tracking-tight">Gestor de Tareas</h1>
          <p className="text-center text-indigo-200 mt-2">Organiza tu día con estilo y eficiencia.</p>
        </header>

        {/* --- FORMULARIO PARA AÑADIR TAREAS --- */}
        <div className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-2xl border border-white/20 mb-8">
          <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
            <div className="md:col-span-1">
              <label htmlFor="title" className="block text-sm font-medium text-indigo-200 mb-1">Título</label>
              <input
                id="title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ej: Terminar reporte"
                className="w-full bg-white/10 p-3 rounded-lg border border-white/20 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all"
              />
            </div>
            <div className="md:col-span-1">
              <label htmlFor="description" className="block text-sm font-medium text-indigo-200 mb-1">Descripción</label>
              <input
                id="description"
                type="text"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="(Opcional)"
                className="w-full bg-white/10 p-3 rounded-lg border border-white/20 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all"
              />
            </div>
            <div className="md:col-span-1">
              <label htmlFor="category" className="block text-sm font-medium text-indigo-200 mb-1">Categoría</label>
              <select
                id="category"
                value={newCategoryId}
                onChange={(e) => setNewCategoryId(Number(e.target.value))}
                className="w-full bg-gray-900 p-3 rounded-lg border border-white/20 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all appearance-none"
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 p-3 rounded-lg font-semibold shadow-lg hover:shadow-indigo-500/50 transition-all transform hover:-translate-y-0.5"
            >
              <PlusIcon/>
              <span>Añadir Tarea</span>
            </button>
          </form>
        </div>
        
        {/* --- FILTROS Y BÚSQUEDA --- */}
        <div className="bg-white/10 backdrop-blur-lg p-4 rounded-2xl shadow-2xl border border-white/20 mb-8 flex flex-col sm:flex-row gap-4 items-center">
            <div className="relative w-full sm:w-1/2">
                <input
                    type="text"
                    placeholder="Buscar por título..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white/10 p-3 pl-10 rounded-lg border border-transparent focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all"
                />
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-200">
                    <SearchIcon />
                </div>
            </div>
             <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="w-full sm:w-auto bg-gray-900 p-3 rounded-lg border border-white/20 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all appearance-none"
             >
                <option value="all">Todas las categorías</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
            </select>
            <div className="flex bg-gray-900/50 p-1 rounded-lg">
                {(['all', 'pending', 'completed'] as const).map(f => (
                     <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors ${filter === f ? 'bg-indigo-600 text-white' : 'text-indigo-200 hover:bg-white/10'}`}
                     >
                        {f === 'all' ? 'Todas' : f === 'pending' ? 'Pendientes' : 'Completadas'} ({statusCounts[f]})
                     </button>
                ))}
            </div>
        </div>

        {/* --- LISTA DE TAREAS --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTasks.map(task => (
            <div
              key={task.id}
              className={`bg-white/10 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 transition-all duration-300 ${task.done ? 'opacity-50' : ''} ${editingTask === task.id ? 'ring-2 ring-indigo-400' : ''}`}
            >
                {editingTask === task.id ? (
                    // --- VISTA DE EDICIÓN ---
                    <div className="p-5">
                        <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full bg-white/20 p-2 rounded-md mb-2 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                        />
                         <textarea
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            className="w-full bg-white/20 p-2 rounded-md mb-3 text-sm h-20 resize-none focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                            <button onClick={cancelEdit} className="px-3 py-1 rounded-md text-sm hover:bg-white/20">Cancelar</button>
                            <button onClick={() => handleSaveEdit(task.id)} className="px-3 py-1 rounded-md text-sm bg-indigo-600 hover:bg-indigo-500 font-semibold flex items-center gap-1.5">
                                <SaveIcon /> Guardar
                            </button>
                        </div>
                    </div>
                ) : (
                    // --- VISTA NORMAL ---
                    <div className="p-5">
                      <div className="flex items-start gap-4">
                        <button
                            onClick={() => handleToggleDone(task)}
                            className={`w-6 h-6 rounded-full border-2 flex-shrink-0 mt-1 transition-all ${
                            task.done ? 'bg-indigo-500 border-indigo-500' : 'border-white/30 hover:border-indigo-400'
                            }`}
                        >
                            {task.done && (
                                <svg className="text-white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                            )}
                        </button>
                        <div className="flex-1">
                            <h3 className={`font-bold text-lg ${task.done ? 'line-through text-gray-400' : ''}`}>{task.title}</h3>
                            <p className={`text-sm text-indigo-200 mt-1 ${task.done ? 'line-through' : ''}`}>{task.description}</p>
                        </div>
                      </div>
                      <div className="mt-4 flex justify-between items-center">
                        {task.category ? (
                          <span
                            style={{ backgroundColor: task.category.color }}
                            className="px-3 py-1 text-xs font-semibold rounded-full text-white/90"
                          >
                            {task.category.name}
                          </span>
                        ) : <div/>}
                        <div className="flex gap-2">
                          <button onClick={() => startEdit(task)} className="p-2 rounded-full hover:bg-white/20 transition-colors"><EditIcon /></button>
                          <button onClick={() => handleDeleteTask(task.id)} className="p-2 rounded-full hover:bg-white/20 transition-colors"><TrashIcon /></button>
                        </div>
                      </div>
                    </div>
                )}
            </div>
          ))}
        </div>

        {filteredTasks.length === 0 && (
            <div className="text-center py-16 bg-white/5 backdrop-blur-lg rounded-2xl mt-8">
                <h3 className="text-xl font-semibold">No hay tareas que mostrar</h3>
                <p className="text-indigo-200 mt-2">Prueba a cambiar los filtros o añade una nueva tarea.</p>
            </div>
        )}
      </div>
    </div>
  );
}
