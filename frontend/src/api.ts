const API_BASE = "http://localhost:8000";

export interface SourceItem {
  filename: string;
  page_number: number;
  department: string;
  relevance: number;
  excerpt: string;
}

export interface UserInfo {
  id: number;
  email: string;
  full_name: string;
  role: string;
}

export async function loginUser(email: string, password: string) {
  const body = new URLSearchParams();
  body.append("username", email);
  body.append("password", password);

  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) throw new Error("Échec de connexion");
  return res.json() as Promise<{ access_token: string; user: UserInfo }>;
}

export async function askAssistant(token: string, question: string) {
  const res = await fetch(`${API_BASE}/api/chat/ask`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) throw new Error("Erreur lors de la requête RAG");
  return res.json() as Promise<{
    answer: string;
    sources: SourceItem[];
    user_role: string;
  }>;
}