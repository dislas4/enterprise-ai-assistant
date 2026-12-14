import { useState } from "react";
import { askAssistant, loginUser, type SourceItem, type UserInfo } from "./api";
interface Message {
  role: "user" | "assistant";
  text: string;
  sources?: SourceItem[];
}

const DEMO_ACCOUNTS = [
  { label: "Alice (IT)", email: "alice.it@corp.com", pass: "ItPass123!" },
  { label: "Bob (HR)", email: "bob.hr@corp.com", pass: "HrPass123!" },
  { label: "Claire (ADMIN)", email: "admin@corp.com", pass: "Admin123!" },
];

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [email, setEmail] = useState("alice.it@corp.com");
  const [password, setPassword] = useState("ItPass123!");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e?: React.FormEvent, preset?: { email: string; pass: string }) {
    if (e) e.preventDefault();
    setError(null);
    const targetEmail = preset ? preset.email : email;
    const targetPass = preset ? preset.pass : password;
    try {
      const data = await loginUser(targetEmail, targetPass);
      setToken(data.access_token);
      setUser(data.user);
      setEmail(targetEmail);
      setPassword(targetPass);
      setMessages([]);
    } catch (err: any) {
      setError(err.message || "Erreur de connexion");
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !question.trim() || loading) return;
    const q = question.trim();
    setQuestion("");
    setError(null);
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setLoading(true);
    try {
      const res = await askAssistant(token, q);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: res.answer, sources: res.sources },
      ]);
    } catch (err: any) {
      setError(err.message || "Erreur RAG");
    } finally {
      setLoading(false);
    }
  }

  if (!token || !user) {
    return (
      <div style={{ maxWidth: 420, margin: "60px auto", fontFamily: "system-ui" }}>
        <h2>Enterprise AI Assistant</h2>
        <p>Connexion sécurisée par rôle (RBAC)</p>
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => handleLogin(undefined, acc)}
              style={{ padding: "6px 10px", cursor: "pointer" }}
            >
              {acc.label}
            </button>
          ))}
        </div>
        <form onSubmit={(e) => handleLogin(e)} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mot de passe"
          />
          <button type="submit" style={{ padding: 10, cursor: "pointer" }}>
            Se connecter
          </button>
        </form>
        {error && <p style={{ color: "crimson" }}>{error}</p>}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 780, margin: "30px auto", fontFamily: "system-ui" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <strong>{user.full_name}</strong> —{" "}
          <span style={{ padding: "2px 8px", border: "1px solid #888", borderRadius: 6 }}>
            Rôle : {user.role}
          </span>
        </div>
        <button
          onClick={() => {
            setToken(null);
            setUser(null);
          }}
        >
          Déconnexion
        </button>
      </div>

      <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16, minHeight: 320, marginBottom: 16 }}>
        {messages.length === 0 && (
          <p style={{ color: "#666" }}>
            Pose une question métier (ex. : « Quelle est la procédure lorsqu'un serveur est indisponible ? » ou « Quelle est la grille salariale ? »).
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} style={{ marginBottom: 16 }}>
            <strong>{m.role === "user" ? "Vous" : "Assistant"} :</strong>
            <p style={{ whiteSpace: "pre-wrap", margin: "4px 0" }}>{m.text}</p>
            {m.sources && m.sources.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                {m.sources.map((s, idx) => (
                  <div
                    key={idx}
                    style={{
                      border: "1px solid #ccc",
                      borderRadius: 6,
                      padding: "6px 10px",
                      fontSize: 12,
                      background: "#fafafa",
                    }}
                  >
                    <strong>{s.filename}</strong> · p.{s.page_number} · [{s.department}] · score {s.relevance}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && <p>Génération en cours via Ollama...</p>}
      </div>

      <form onSubmit={handleSend} style={{ display: "flex", gap: 8 }}>
        <input
          style={{ flex: 1, padding: 10 }}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Pose ta question..."
        />
        <button type="submit" disabled={loading} style={{ padding: "10px 18px", cursor: "pointer" }}>
          Envoyer
        </button>
      </form>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
    </div>
  );
}