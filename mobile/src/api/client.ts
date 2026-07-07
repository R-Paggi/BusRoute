import Constants from "expo-constants";

// A URL da API vem do app.json (extra.apiUrl).
// IMPORTANTE: em dispositivo físico ou emulador, "localhost" não aponta para
// o seu computador. Use o IP local da máquina que roda o backend
// (ex: http://192.168.0.10:3333). Veja o README do mobile para descobrir o IP.
const API_URL = (Constants.expoConfig?.extra?.apiUrl as string) || "http://localhost:3333";

interface RequestOptions {
  method?: "GET" | "POST" | "DELETE" | "PUT";
  body?: unknown;
  token?: string | null;
}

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
