import { useState, useEffect } from 'react'
import './App.css'

interface User {
  id: number
  name: string
  phone: string
}

const API_URL = 'http://localhost:3000'

function App() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [newName, setNewName] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [creating, setCreating] = useState(false)

  const [editingId, setEditingId] = useState<number | null>(null)
  const [editName, setEditName] = useState('')
  const [editPhone, setEditPhone] = useState('')

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const res = await fetch(`${API_URL}/users`)
      if (!res.ok) throw new Error('Error al obtener usuarios')
      setUsers(await res.json())
      setError(null)
    } catch {
      setError('No se pudo conectar con el servidor')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [])

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)
    try {
      const res = await fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName, phone: newPhone }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setNewName('')
      setNewPhone('')
      await fetchUsers()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error al crear usuario')
    } finally {
      setCreating(false)
    }
  }

  const deleteUser = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/users/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      await fetchUsers()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error al eliminar usuario')
    }
  }

  const startEdit = (user: User) => {
    setEditingId(user.id)
    setEditName(user.name)
    setEditPhone(user.phone)
  }

  const saveEdit = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName, phone: editPhone }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setEditingId(null)
      await fetchUsers()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error al actualizar usuario')
    }
  }

  return (
    <div className="container">
      <h1>Gestión de Usuarios</h1>

      {error && (
        <div className="alert">
          {error}
          <button className="alert-close" onClick={() => setError(null)}>✕</button>
        </div>
      )}

      <form className="create-form" onSubmit={createUser}>
        <input
          className="input"
          placeholder="Nombre"
          value={newName}
          onChange={e => setNewName(e.target.value)}
        />
        <input
          className="input"
          placeholder="Teléfono"
          value={newPhone}
          onChange={e => setNewPhone(e.target.value)}
        />
        <button className="btn btn-green" type="submit" disabled={creating}>
          {creating ? 'Agregando...' : '+ Agregar'}
        </button>
      </form>

      {loading ? (
        <p className="status-text">Cargando usuarios...</p>
      ) : users.length === 0 ? (
        <p className="status-text">No hay usuarios. ¡Crea el primero!</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Teléfono</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>
                  {editingId === user.id
                    ? <input className="input input-sm" value={editName} onChange={e => setEditName(e.target.value)} />
                    : user.name}
                </td>
                <td>
                  {editingId === user.id
                    ? <input className="input input-sm" value={editPhone} onChange={e => setEditPhone(e.target.value)} />
                    : user.phone}
                </td>
                <td className="actions">
                  {editingId === user.id ? (
                    <>
                      <button className="btn btn-blue" onClick={() => saveEdit(user.id)}>Guardar</button>
                      <button className="btn btn-gray" onClick={() => setEditingId(null)}>Cancelar</button>
                    </>
                  ) : (
                    <>
                      <button className="btn btn-orange" onClick={() => startEdit(user)}>Editar</button>
                      <button className="btn btn-red" onClick={() => deleteUser(user.id)}>Eliminar</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default App
