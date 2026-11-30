
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// Función central para comunicarnos con el backend
export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.mensaje || "Error al comunicarse con el servidor");
  }

  return data;
}

// Iniciar sesión
export async function iniciarSesion(email, password) {
  return apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

// Consultar usuario autenticado
export async function obtenerUsuario() {
  return apiFetch("/auth/me");
}

// Cerrar sesión local
export function cerrarSesion() {
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
}
