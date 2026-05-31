// src/services/userService.ts
import pool from "../config/database.ts";
import type { User, CreateUserRequest, UpdateUserRequest } from "../models/User.ts";

export class UserService {
  // Obtener todos los usuarios
  static async getAllUsers(): Promise<User[]> {
    const client = await pool.connect();
    try {
      const result = await client.query("SELECT * FROM users ORDER BY id");
      return result.rows;
    } finally {
      client.release();
    }
  }

  // Obtener un usuario por ID
  static async getUserById(id: number): Promise<User | null> {
    const client = await pool.connect();
    try {
      const result = await client.query("SELECT * FROM users WHERE id = $1", [
        id,
      ]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  // Crear un nuevo usuario
  static async createUser(userData: CreateUserRequest): Promise<User> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        "INSERT INTO users (name, phone) VALUES ($1, $2) RETURNING *",
        [userData.name, userData.phone]
      );
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  // Reemplazar un usuario completo (PUT)
  static async replaceUser(
    id: number,
    userData: { name: string; phone: string }
  ): Promise<User | null> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        "UPDATE users SET name = $1, phone = $2 WHERE id = $3 RETURNING *",
        [userData.name, userData.phone, id]
      );
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  // Actualizar parcialmente un usuario (PATCH)
  static async updateUser(
    id: number,
    userData: UpdateUserRequest
  ): Promise<User | null> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        "UPDATE users SET name = COALESCE($1, name), phone = COALESCE($2, phone) WHERE id = $3 RETURNING *",
        [userData.name, userData.phone, id]
      );
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  // Eliminar un usuario
  static async deleteUser(id: number): Promise<boolean> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        "DELETE FROM users WHERE id = $1 RETURNING id",
        [id]
      );
      return result.rowCount !== null && result.rowCount > 0;
    } finally {
      client.release();
    }
  }
}
