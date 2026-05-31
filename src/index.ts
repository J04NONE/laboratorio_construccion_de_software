import express from "express";
import type { Request, Response, NextFunction } from "express";
import cors from "cors";
import { testConnection, initializeTables } from "./config/database.ts";
import { UserService } from "./services/user.service.ts";

const app = express();
const PORT = process.env.PORT ?? 3000;

// Definición de las opciones con el tipo estricto de la librería
const corsOptions: cors.CorsOptions = {
  origin: ["http://localhost:3000", "http://localhost:5173", "https://tu-app-de-produccion.com"], // Dominios permitidos
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE"], // Métodos HTTP permitidos
};

// Aplicar las opciones al middleware
app.use(cors(corsOptions));
app.use(express.json());

// Valida que el parámetro :id sea un entero positivo
function parseId(param: string): number | null {
  const id = Number(param);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// 1. GET /users - Obtener todos los usuarios
app.get("/users", async (req: Request, res: Response) => {
  const users = await UserService.getAllUsers();
  return res.status(200).json(users);
});

// 2. GET /users/:id - Obtener un usuario por ID
app.get("/users/:id", async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ message: "ID inválido." });
  const user = await UserService.getUserById(id);
  if (!user) return res.status(404).json({ message: "Usuario no encontrado." });
  return res.status(200).json(user);
});

// 3. POST /users - Crear un nuevo usuario
app.post("/users", async (req: Request, res: Response) => {
  const { name, phone } = req.body as { name?: string; phone?: string };
  if (!name?.trim() || !phone?.trim()) {
    return res.status(400).json({ message: "Nombre y teléfono son requeridos." });
  }
  const newUser = await UserService.createUser({ name: name.trim(), phone: phone.trim() });
  return res.status(201).json(newUser);
});

// 4. PUT /users/:id - Reemplazar un usuario completo
app.put("/users/:id", async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ message: "ID inválido." });
  const { name, phone } = req.body as { name?: string; phone?: string };
  if (!name?.trim() || !phone?.trim()) {
    return res.status(400).json({ message: "Nombre y teléfono son requeridos." });
  }
  const replaced = await UserService.replaceUser(id, { name: name.trim(), phone: phone.trim() });
  if (!replaced) return res.status(404).json({ message: "Usuario no encontrado." });
  return res.status(200).json(replaced);
});

// 5. PATCH /users/:id - Actualizar parcialmente un usuario
app.patch("/users/:id", async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ message: "ID inválido." });
  const { name, phone } = req.body as { name?: string; phone?: string };
  if (!name?.trim() && !phone?.trim()) {
    return res.status(400).json({ message: "Se requiere al menos nombre o teléfono." });
  }
  const updated = await UserService.updateUser(id, {
    name: name?.trim() || undefined,
    phone: phone?.trim() || undefined,
  });
  if (!updated) return res.status(404).json({ message: "Usuario no encontrado." });
  return res.status(200).json(updated);
});

// 6. DELETE /users/:id - Eliminar un usuario
app.delete("/users/:id", async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ message: "ID inválido." });
  const deleted = await UserService.deleteUser(id);
  if (!deleted) return res.status(404).json({ message: "Usuario no encontrado." });
  return res.status(200).json({ message: "Usuario eliminado." });
});

// Middleware de manejo de errores — devuelve JSON en lugar de HTML
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(500).json({ message: "Error interno del servidor." });
});

// Inicializar DB primero, luego iniciar el servidor
async function start(): Promise<void> {
  await testConnection();
  await initializeTables();
  app.listen(PORT, () => {
    console.log(`Running in http://localhost:${PORT}`);
  });
}

start();
