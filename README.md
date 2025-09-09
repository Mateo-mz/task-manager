# 📋 Task Manager - Gestor de Tareas

Un hermoso gestor de tareas con diseño inspirado en Windows 11, construido con React, Node.js y PostgreSQL.

## ✨ Características

- 🎨 **Diseño moderno** inspirado en Windows 11 con efectos glassmorphism
- 📱 **Responsive** - funciona perfectamente en móviles y escritorio
- 🔍 **Búsqueda y filtros** avanzados por título y categoría
- 📂 **Categorías** personalizables con colores
- ✅ **Estados de tareas** (pendientes/completadas)
- ✏️ **Edición inline** de tareas
- 🗑️ **Eliminación** de tareas
- 🎯 **Interfaz intuitiva** y fácil de usar

## 🛠️ Tecnologías

### Frontend
- **React 19** con TypeScript
- **Tailwind CSS** para estilos
- **Vite** como bundler
- **Axios** para peticiones HTTP

### Backend
- **Node.js** con Express
- **PostgreSQL** como base de datos
- **CORS** habilitado para desarrollo

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js (versión 18 o superior)
- PostgreSQL
- Git

### 1. Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/task-manager.git
cd task-manager
```

### 2. Configurar la base de datos
```bash
# Crear base de datos en PostgreSQL
createdb task_manager

# Ejecutar el script de inicialización (si existe)
psql -d task_manager -f database/init.sql
```

### 3. Configurar variables de entorno

#### Backend (server/)
```bash
cp server/env.example server/.env
# Editar server/.env con tus credenciales de base de datos
```

#### Frontend (client/)
```bash
cp client/env.example client/.env
# Editar client/.env si necesitas cambiar la URL del API
```

### 4. Instalar dependencias
```bash
# Instalar dependencias del servidor
cd server
npm install

# Instalar dependencias del cliente
cd ../client
npm install
```

### 5. Ejecutar el proyecto

#### Terminal 1 - Servidor
```bash
cd server
npm start
```

#### Terminal 2 - Cliente
```bash
cd client
npm run dev
```

El proyecto estará disponible en:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000

## 📁 Estructura del Proyecto

```
task-manager/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/     # Componentes React
│   │   └── ...
│   └── package.json
├── server/                 # Backend Node.js
│   ├── index.js           # Servidor principal
│   └── package.json
├── .gitignore
└── README.md
```

## 🎨 Diseño

El proyecto utiliza un diseño moderno inspirado en Windows 11 con:
- Gradientes púrpura/azul
- Efectos glassmorphism
- Bordes redondeados
- Animaciones suaves
- Tipografía moderna

## 🔧 Scripts Disponibles

### Servidor
- `npm start` - Inicia el servidor en modo producción
- `npm run dev` - Inicia el servidor en modo desarrollo

### Cliente
- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza la build de producción

## 📝 API Endpoints

### Tareas
- `GET /tasks` - Obtener todas las tareas
- `POST /tasks` - Crear nueva tarea
- `PUT /tasks/:id` - Actualizar tarea
- `PUT /tasks/:id/toggle` - Cambiar estado de tarea
- `DELETE /tasks/:id` - Eliminar tarea

### Categorías
- `GET /categories` - Obtener todas las categorías
- `POST /categories` - Crear nueva categoría

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 👨‍💻 Autor

**Tu Nombre**
- GitHub: [@tu-usuario](https://github.com/tu-usuario)

---

⭐ ¡No olvides darle una estrella al proyecto si te gusta!
