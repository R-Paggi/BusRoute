const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333";

interface RequestOptions {
  method?: "GET" | "POST" | "DELETE" | "PUT";
  body?: unknown;
  token?: string | null;
}

// Wrapper simples em volta do fetch para falar com a API do BusRoute
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, token } = options;

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error ? JSON.stringify(errorBody.error) : `Erro ${response.status}`);
  }

  if (response.status === 204) return undefined as T;
  return response.json();
}
