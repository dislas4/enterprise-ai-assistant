// import { useState } from "react";
// import { askAssistant, loginUser, type SourceItem, type UserInfo } from "./api";
// interface Message {
//   role: "user" | "assistant";
//   text: string;
//   sources?: SourceItem[];
// }

// const DEMO_ACCOUNTS = [
//   { label: "Alice (IT)", email: "alice.it@corp.com", pass: "ItPass123!" },
//   { label: "Bob (HR)", email: "bob.hr@corp.com", pass: "HrPass123!" },
//   { label: "Claire (ADMIN)", email: "admin@corp.com", pass: "Admin123!" },
// ];

// export default function App() {
//   const [token, setToken] = useState<string | null>(null);
//   const [user, setUser] = useState<UserInfo | null>(null);
//   const [email, setEmail] = useState("alice.it@corp.com");
//   const [password, setPassword] = useState("ItPass123!");
//   const [question, setQuestion] = useState("");
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   async function handleLogin(e?: React.FormEvent, preset?: { email: string; pass: string }) {
//     if (e) e.preventDefault();
//     setError(null);
//     const targetEmail = preset ? preset.email : email;
//     const targetPass = preset ? preset.pass : password;
//     try {
//       const data = await loginUser(targetEmail, targetPass);
//       setToken(data.access_token);
//       setUser(data.user);
//       setEmail(targetEmail);
//       setPassword(targetPass);
//       setMessages([]);
//     } catch (err: any) {
//       setError(err.message || "Erreur de connexion");
//     }
//   }

//   async function handleSend(e: React.FormEvent) {
//     e.preventDefault();
//     if (!token || !question.trim() || loading) return;
//     const q = question.trim();
//     setQuestion("");
//     setError(null);
//     setMessages((prev) => [...prev, { role: "user", text: q }]);
//     setLoading(true);
//     try {
//       const res = await askAssistant(token, q);
//       setMessages((prev) => [
//         ...prev,
//         { role: "assistant", text: res.answer, sources: res.sources },
//       ]);
//     } catch (err: any) {
//       setError(err.message || "Erreur RAG");
//     } finally {
//       setLoading(false);
//     }
//   }

//   if (!token || !user) {
//     return (
//       <div style={{ maxWidth: 420, margin: "60px auto", fontFamily: "system-ui" }}>
//         <h2>Enterprise AI Assistant</h2>
//         <p>Connexion sécurisée par rôle (RBAC)</p>
//         <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
//           {DEMO_ACCOUNTS.map((acc) => (
//             <button
//               key={acc.email}
//               type="button"
//               onClick={() => handleLogin(undefined, acc)}
//               style={{ padding: "6px 10px", cursor: "pointer" }}
//             >
//               {acc.label}
//             </button>
//           ))}
//         </div>
//         <form onSubmit={(e) => handleLogin(e)} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
//           <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
//           <input
//             type="password"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             placeholder="Mot de passe"
//           />
//           <button type="submit" style={{ padding: 10, cursor: "pointer" }}>
//             Se connecter
//           </button>
//         </form>
//         {error && <p style={{ color: "crimson" }}>{error}</p>}
//       </div>
//     );
//   }

//   return (
//     <div style={{ maxWidth: 780, margin: "30px auto", fontFamily: "system-ui" }}>
//       <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
//         <div>
//           <strong>{user.full_name}</strong> —{" "}
//           <span style={{ padding: "2px 8px", border: "1px solid #888", borderRadius: 6 }}>
//             Rôle : {user.role}
//           </span>
//         </div>
//         <button
//           onClick={() => {
//             setToken(null);
//             setUser(null);
//           }}
//         >
//           Déconnexion
//         </button>
//       </div>

//       <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16, minHeight: 320, marginBottom: 16 }}>
//         {messages.length === 0 && (
//           <p style={{ color: "#666" }}>
//             Pose une question métier (ex. : « Quelle est la procédure lorsqu'un serveur est indisponible ? » ou « Quelle est la grille salariale ? »).
//           </p>
//         )}
//         {messages.map((m, i) => (
//           <div key={i} style={{ marginBottom: 16 }}>
//             <strong>{m.role === "user" ? "Vous" : "Assistant"} :</strong>
//             <p style={{ whiteSpace: "pre-wrap", margin: "4px 0" }}>{m.text}</p>
//             {m.sources && m.sources.length > 0 && (
//               <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
//                 {m.sources.map((s, idx) => (
//                   <div
//                     key={idx}
//                     style={{
//                       border: "1px solid #ccc",
//                       borderRadius: 6,
//                       padding: "6px 10px",
//                       fontSize: 12,
//                       background: "#fafafa",
//                     }}
//                   >
//                     <strong>{s.filename}</strong> · p.{s.page_number} · [{s.department}] · score {s.relevance}
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         ))}
//         {loading && <p>Génération en cours via Ollama...</p>}
//       </div>

//       <form onSubmit={handleSend} style={{ display: "flex", gap: 8 }}>
//         <input
//           style={{ flex: 1, padding: 10 }}
//           value={question}
//           onChange={(e) => setQuestion(e.target.value)}
//           placeholder="Pose ta question..."
//         />
//         <button type="submit" disabled={loading} style={{ padding: "10px 18px", cursor: "pointer" }}>
//           Envoyer
//         </button>
//       </form>
//       {error && <p style={{ color: "crimson" }}>{error}</p>}
//     </div>
//   );
// }

import { useState, type FormEvent, type DragEvent } from "react";
import {
  askAssistant,
  loginUser,
  uploadDocument,
  type SourceItem,
  type UserInfo,
} from "./api";

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  sources?: SourceItem[];
  timestamp: string;
}

type DepartmentOption = "IT" | "HR" | "PUBLIC";

const DEMO_ACCOUNTS = [
  {
    label: "Alice (IT)",
    role: "IT",
    email: "alice.it@corp.com",
    pass: "ItPass123!",
    scope: "IT + PUBLIC",
  },
  {
    label: "Bob (HR)",
    role: "HR",
    email: "bob.hr@corp.com",
    pass: "HrPass123!",
    scope: "HR + PUBLIC",
  },
  {
    label: "Claire (ADMIN)",
    role: "ADMIN",
    email: "admin@corp.com",
    pass: "Admin123!",
    scope: "Tous départements",
  },
];

const QUICK_PROMPTS = [
  "Quelle est la procédure lorsqu'un serveur est indisponible ?",
  "Quelle est la grille salariale 2026 ?",
  "Quelles sont les règles de télétravail ?",
];

function formatNow() {
  return new Date().toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getScopeLabel(role: string) {
  if (role === "ADMIN") return "Périmètre : ADMIN · IT · HR · PUBLIC";
  if (role === "IT") return "Périmètre : IT · PUBLIC";
  if (role === "HR") return "Périmètre : HR · PUBLIC";
  return `Périmètre : ${role} · PUBLIC`;
}

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserInfo | null>(null);

  const [email, setEmail] = useState("alice.it@corp.com");
  const [password, setPassword] = useState("ItPass123!");
  const [authLoading, setAuthLoading] = useState(false);

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [activeSource, setActiveSource] = useState<SourceItem | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [department, setDepartment] = useState<DepartmentOption>("IT");
  const [isDragging, setIsDragging] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);

  async function handleLogin(
    e?: FormEvent,
    preset?: { email: string; pass: string; role?: string }
  ) {
    if (e) e.preventDefault();
    setError(null);
    setUploadNotice(null);
    setActiveSource(null);
    setAuthLoading(true);

    const targetEmail = preset ? preset.email : email;
    const targetPass = preset ? preset.pass : password;

    try {
      const data = await loginUser(targetEmail, targetPass);
      setToken(data.access_token);
      setUser(data.user);
      setEmail(targetEmail);
      setPassword(targetPass);
      setMessages([]);
      if (data.user.role === "HR") setDepartment("HR");
      else if (data.user.role === "IT") setDepartment("IT");
      else setDepartment("PUBLIC");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erreur de connexion");
    } finally {
      setAuthLoading(false);
    }
  }

  async function submitQuestion(rawQuestion: string) {
    if (!token || !rawQuestion.trim() || chatLoading) return;
    const q = rawQuestion.trim();
    setQuestion("");
    setError(null);

    const userMsg: Message = {
      id: `${Date.now()}-u`,
      role: "user",
      text: q,
      timestamp: formatNow(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setChatLoading(true);

    try {
      const res = await askAssistant(token, q);
      const botMsg: Message = {
        id: `${Date.now()}-a`,
        role: "assistant",
        text: res.answer,
        sources: res.sources,
        timestamp: formatNow(),
      };
      setMessages((prev) => [...prev, botMsg]);
      if (res.sources && res.sources.length > 0) {
        setActiveSource(res.sources[0]);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erreur lors de la requête RAG");
    } finally {
      setChatLoading(false);
    }
  }

  function handleSend(e: FormEvent) {
    e.preventDefault();
    void submitQuestion(question);
  }

  function handleFileChange(file: File | null) {
    setUploadNotice(null);
    setError(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".pdf") && !lower.endsWith(".txt")) {
      setError("Seuls les fichiers .pdf et .txt sont acceptés.");
      return;
    }
    setSelectedFile(file);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0] ?? null;
    handleFileChange(dropped);
  }

  async function handleUpload(e: FormEvent) {
    e.preventDefault();
    if (!token || !selectedFile || uploadLoading) return;
    setUploadLoading(true);
    setUploadNotice(null);
    setError(null);

    try {
      const res = await uploadDocument(token, selectedFile, department);
      const chunksInfo =
        typeof res.chunks_created === "number"
          ? ` (${res.chunks_created} chunks indexés)`
          : "";
      setUploadNotice(
        `« ${res.filename} » indexé dans [${res.department}]${chunksInfo}.`
      );
      setSelectedFile(null);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Erreur lors de l'upload du document"
      );
    } finally {
      setUploadLoading(false);
    }
  }

  return (
    <div style={styles.appShell}>
      {/* Top Bar */}
      <header style={styles.topBar}>
        <div style={styles.brandGroup}>
          <div style={styles.brandMark}>RAG · RBAC</div>
          <div>
            <div style={styles.brandTitle}>Enterprise AI Assistant</div>
            <div style={styles.brandSub}>
              FastAPI · PostgreSQL pgvector · Ollama (llama3.2 / nomic-embed-text)
            </div>
          </div>
        </div>

        {user ? (
          <div style={styles.userCluster}>
            <span style={styles.rolePill}>{user.role}</span>
            <div style={styles.userMeta}>
              <div style={styles.userName}>{user.full_name}</div>
              <div style={styles.userScope}>{getScopeLabel(user.role)}</div>
            </div>
            <button
              type="button"
              style={styles.ghostBtn}
              onClick={() => {
                setToken(null);
                setUser(null);
                setMessages([]);
                setActiveSource(null);
                setUploadNotice(null);
              }}
            >
              Déconnexion
            </button>
          </div>
        ) : (
          <div style={styles.statusBadge}>● Local Stack Ready</div>
        )}
      </header>

      {!token || !user ? (
        /* Login View */
        <main style={styles.loginContainer}>
          <div style={styles.loginCard}>
            <div style={styles.eyebrow}>ZERO-TRUST DOCUMENT RETRIEVAL</div>
            <h1 style={styles.loginTitle}>Connexion sécurisée par rôle</h1>
            <p style={styles.loginDesc}>
              Chaque requête interroge uniquement les documents autorisés pour le
              département de l&apos;utilisateur connecté.
            </p>

            <div style={styles.presetGrid}>
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={authLoading}
                  onClick={() =>
                    void handleLogin(undefined, {
                      email: acc.email,
                      pass: acc.pass,
                      role: acc.role,
                    })
                  }
                  style={styles.presetBtn}
                >
                  <span style={styles.presetTitle}>{acc.label}</span>
                  <span style={styles.presetScope}>{acc.scope}</span>
                </button>
              ))}
            </div>

            <form onSubmit={(e) => void handleLogin(e)} style={styles.formStack}>
              <label style={styles.label}>
                Adresse e-mail
                <input
                  style={styles.input}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@corp.com"
                  required
                />
              </label>
              <label style={styles.label}>
                Mot de passe
                <input
                  type="password"
                  style={styles.input}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                />
              </label>
              <button
                type="submit"
                disabled={authLoading}
                style={styles.primaryBtn}
              >
                {authLoading ? "Authentification..." : "Accéder au cockpit"}
              </button>
            </form>

            {error && <div style={styles.errorBox}>{error}</div>}
          </div>
        </main>
      ) : (
        /* Enterprise Workspace */
        <main style={styles.workspaceGrid}>
          {/* Left Sidebar: Ingestion + RBAC */}
          <aside style={styles.sidebar}>
            <section style={styles.panel}>
              <div style={styles.panelHeader}>
                <h2 style={styles.panelTitle}>Ingestion documentaire</h2>
                <span style={styles.panelTag}>POST /api/docs/upload</span>
              </div>
              <p style={styles.panelHint}>
                Ajoutez un document (.pdf ou .txt) et associez-le à un périmètre
                départemental.
              </p>

              <form onSubmit={(e) => void handleUpload(e)} style={styles.formStack}>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  style={{
                    ...styles.dropzone,
                    ...(isDragging ? styles.dropzoneActive : {}),
                  }}
                >
                  <input
                    id="doc-upload-input"
                    type="file"
                    accept=".pdf,.txt,application/pdf,text/plain"
                    onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                    style={{ display: "none" }}
                  />
                  <label htmlFor="doc-upload-input" style={styles.dropzoneLabel}>
                    <div style={styles.dropzoneMain}>
                      {selectedFile
                        ? selectedFile.name
                        : "Glisser un fichier ou cliquer"}
                    </div>
                    <div style={styles.dropzoneSub}>
                      {selectedFile
                        ? `${Math.max(1, Math.round(selectedFile.size / 1024))} Ko · Prêt à indexer`
                        : "Formats supportés : PDF, TXT"}
                    </div>
                  </label>
                </div>

                <label style={styles.label}>
                  Département cible (RBAC)
                  <select
                    value={department}
                    onChange={(e) =>
                      setDepartment(e.target.value as DepartmentOption)
                    }
                    style={styles.select}
                  >
                    <option value="IT">IT</option>
                    <option value="HR">HR</option>
                    <option value="PUBLIC">PUBLIC</option>
                  </select>
                </label>

                <button
                  type="submit"
                  disabled={!selectedFile || uploadLoading}
                  style={{
                    ...styles.primaryBtn,
                    ...(!selectedFile || uploadLoading ? styles.disabledBtn : {}),
                  }}
                >
                  {uploadLoading
                    ? "Vectorisation en cours..."
                    : "Indexer le document"}
                </button>
              </form>

              {uploadNotice && (
                <div style={styles.successBox}>{uploadNotice}</div>
              )}
            </section>

            <section style={styles.panel}>
              <h2 style={styles.panelTitle}>Extrait de source sélectionné</h2>
              {activeSource ? (
                <div style={styles.excerptCard}>
                  <div style={styles.excerptMeta}>
                    <strong>{activeSource.filename}</strong>
                    <span>p. {activeSource.page_number}</span>
                  </div>
                  <div style={styles.excerptBadges}>
                    <span style={styles.deptBadge}>{activeSource.department}</span>
                    <span style={styles.scoreBadge}>
                      Pertinence : {Number(activeSource.relevance).toFixed(3)}
                    </span>
                  </div>
                  <p style={styles.excerptText}>{activeSource.excerpt}</p>
                </div>
              ) : (
                <p style={styles.panelHint}>
                  Cliquez sur une carte source sous une réponse de l&apos;assistant
                  pour inspecter l&apos;extrait vectoriel.
                </p>
              )}
            </section>
          </aside>

          {/* Center/Right: Chat + Citations */}
          <section style={styles.chatColumn}>
            <div style={styles.promptBar}>
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={chatLoading}
                  onClick={() => void submitQuestion(prompt)}
                  style={styles.promptChip}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div style={styles.messagesPane}>
              {messages.length === 0 && (
                <div style={styles.emptyState}>
                  <div style={styles.emptyTitle}>
                    Interrogez la base documentaire ({getScopeLabel(user.role)})
                  </div>
                  <p style={styles.emptyDesc}>
                    Les réponses sont générées localement par <code>llama3.2</code>{" "}
                    uniquement à partir des chunks autorisés par votre rôle.
                  </p>
                </div>
              )}

              {messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    ...styles.messageCard,
                    ...(m.role === "user" ? styles.userCard : styles.assistantCard),
                  }}
                >
                  <div style={styles.messageHeader}>
                    <strong>
                      {m.role === "user" ? user.full_name : "Assistant RAG"}
                    </strong>
                    <span style={styles.timestamp}>{m.timestamp}</span>
                  </div>

                  <p style={styles.messageBody}>{m.text}</p>

                  {m.sources && m.sources.length > 0 && (
                    <div style={styles.sourcesWrap}>
                      {m.sources.map((s, idx) => {
                        const isSelected = activeSource === s;
                        return (
                          <button
                            key={`${s.filename}-${s.page_number}-${idx}`}
                            type="button"
                            onClick={() => setActiveSource(s)}
                            style={{
                              ...styles.sourceChip,
                              ...(isSelected ? styles.sourceChipSelected : {}),
                            }}
                          >
                            <span style={styles.sourceFile}>{s.filename}</span>
                            <span style={styles.sourceMeta}>
                              p.{s.page_number} · [{s.department}] ·{" "}
                              {Number(s.relevance).toFixed(3)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}

              {chatLoading && (
                <div style={styles.loadingBanner}>
                  Recherche vectorielle filtrée RBAC &amp; génération via Ollama...
                </div>
              )}
            </div>

            {error && <div style={styles.errorBox}>{error}</div>}

            <form onSubmit={handleSend} style={styles.composerForm}>
              <input
                style={styles.composerInput}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Posez une question métier sur les documents autorisés..."
                disabled={chatLoading}
              />
              <button
                type="submit"
                disabled={chatLoading || !question.trim()}
                style={{
                  ...styles.primaryBtn,
                  ...styles.sendBtn,
                  ...(chatLoading || !question.trim() ? styles.disabledBtn : {}),
                }}
              >
                Envoyer
              </button>
            </form>
          </section>
        </main>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  appShell: {
    minHeight: "100vh",
    background: "#0b0d12",
    color: "#e6eaf2",
    fontFamily:
      'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    display: "flex",
    flexDirection: "column",
  },
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 24px",
    borderBottom: "1px solid #1e2433",
    background: "#0f131b",
    gap: 16,
    flexWrap: "wrap",
  },
  brandGroup: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  brandMark: {
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    color: "#fff",
    fontWeight: 700,
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 8,
    letterSpacing: 0.6,
  },
  brandTitle: {
    fontWeight: 700,
    fontSize: 15,
    color: "#f8fafc",
  },
  brandSub: {
    fontSize: 12,
    color: "#8b95a9",
  },
  statusBadge: {
    fontSize: 12,
    color: "#34d399",
    background: "rgba(16, 185, 129, 0.1)",
    border: "1px solid rgba(16, 185, 129, 0.25)",
    padding: "5px 10px",
    borderRadius: 999,
  },
  userCluster: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  rolePill: {
    background: "rgba(99, 102, 241, 0.18)",
    color: "#a5b4fc",
    border: "1px solid rgba(99, 102, 241, 0.4)",
    padding: "4px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
  },
  userMeta: {
    lineHeight: 1.25,
  },
  userName: {
    fontSize: 13,
    fontWeight: 600,
  },
  userScope: {
    fontSize: 11,
    color: "#94a3b8",
  },
  ghostBtn: {
    background: "transparent",
    color: "#cbd5e1",
    border: "1px solid #2b3346",
    borderRadius: 8,
    padding: "7px 12px",
    fontSize: 12,
    cursor: "pointer",
  },
  loginContainer: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loginCard: {
    width: "100%",
    maxWidth: 460,
    background: "#121722",
    border: "1px solid #222a3a",
    borderRadius: 16,
    padding: 28,
    boxShadow: "0 20px 50px rgba(0, 0, 0, 0.45)",
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 1.1,
    color: "#818cf8",
    marginBottom: 8,
  },
  loginTitle: {
    margin: "0 0 8px",
    fontSize: 22,
    color: "#f8fafc",
  },
  loginDesc: {
    margin: "0 0 20px",
    fontSize: 13,
    color: "#94a3b8",
    lineHeight: 1.5,
  },
  presetGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 8,
    marginBottom: 20,
  },
  presetBtn: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 3,
    padding: "10px 10px",
    background: "#181f2e",
    border: "1px solid #283247",
    borderRadius: 10,
    color: "#e2e8f0",
    cursor: "pointer",
    textAlign: "left",
  },
  presetTitle: {
    fontSize: 12,
    fontWeight: 600,
  },
  presetScope: {
    fontSize: 10,
    color: "#94a3b8",
  },
  formStack: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  label: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    fontSize: 12,
    color: "#cbd5e1",
    fontWeight: 500,
  },
  input: {
    background: "#0c1018",
    border: "1px solid #283247",
    borderRadius: 9,
    padding: "10px 12px",
    color: "#f8fafc",
    fontSize: 13,
  },
  select: {
    background: "#0c1018",
    border: "1px solid #283247",
    borderRadius: 9,
    padding: "10px 12px",
    color: "#f8fafc",
    fontSize: 13,
  },
  primaryBtn: {
    background: "linear-gradient(135deg, #6366f1, #7c3aed)",
    color: "#fff",
    border: "none",
    borderRadius: 10,
    padding: "11px 16px",
    fontWeight: 600,
    fontSize: 13,
    cursor: "pointer",
  },
  disabledBtn: {
    opacity: 0.45,
    cursor: "not-allowed",
  },
  workspaceGrid: {
    flex: 1,
    display: "grid",
    gridTemplateColumns: "340px 1fr",
    gap: 20,
    padding: 20,
    maxWidth: 1360,
    width: "100%",
    margin: "0 auto",
    boxSizing: "border-box",
  },
  sidebar: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  panel: {
    background: "#121722",
    border: "1px solid #222a3a",
    borderRadius: 14,
    padding: 18,
  },
  panelHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  panelTitle: {
    margin: 0,
    fontSize: 14,
    fontWeight: 700,
    color: "#f1f5f9",
  },
  panelTag: {
    fontSize: 10,
    color: "#a5b4fc",
    background: "rgba(99, 102, 241, 0.14)",
    padding: "3px 7px",
    borderRadius: 6,
    fontFamily: "monospace",
  },
  panelHint: {
    margin: "0 0 14px",
    fontSize: 12,
    color: "#94a3b8",
    lineHeight: 1.45,
  },
  dropzone: {
    border: "1px dashed #334155",
    borderRadius: 10,
    background: "#0d111a",
    transition: "border-color 0.15s ease",
  },
  dropzoneActive: {
    borderColor: "#818cf8",
    background: "rgba(99, 102, 241, 0.08)",
  },
  dropzoneLabel: {
    display: "block",
    padding: "16px 12px",
    textAlign: "center",
    cursor: "pointer",
  },
  dropzoneMain: {
    fontSize: 12,
    fontWeight: 600,
    color: "#e2e8f0",
  },
  dropzoneSub: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 4,
  },
  excerptCard: {
    background: "#0d111a",
    border: "1px solid #232c3d",
    borderRadius: 10,
    padding: 12,
  },
  excerptMeta: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 12,
    color: "#f8fafc",
    marginBottom: 8,
  },
  excerptBadges: {
    display: "flex",
    gap: 8,
    marginBottom: 10,
    flexWrap: "wrap",
  },
  deptBadge: {
    fontSize: 10,
    fontWeight: 700,
    padding: "2px 7px",
    borderRadius: 6,
    background: "rgba(56, 189, 248, 0.15)",
    color: "#7dd3fc",
  },
  scoreBadge: {
    fontSize: 10,
    padding: "2px 7px",
    borderRadius: 6,
    background: "rgba(148, 163, 184, 0.14)",
    color: "#cbd5e1",
  },
  excerptText: {
    margin: 0,
    fontSize: 12,
    lineHeight: 1.5,
    color: "#cbd5e1",
    whiteSpace: "pre-wrap",
  },
  chatColumn: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    background: "#121722",
    border: "1px solid #222a3a",
    borderRadius: 14,
    padding: 18,
    minHeight: 540,
  },
  promptBar: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  },
  promptChip: {
    background: "#182030",
    border: "1px solid #2a354b",
    color: "#cbd5e1",
    borderRadius: 999,
    padding: "6px 12px",
    fontSize: 11,
    cursor: "pointer",
  },
  messagesPane: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: 12,
    overflowY: "auto",
    padding: "6px 2px",
  },
  emptyState: {
    margin: "auto",
    textAlign: "center",
    maxWidth: 460,
    padding: 24,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: 600,
    color: "#f1f5f9",
    marginBottom: 6,
  },
  emptyDesc: {
    margin: 0,
    fontSize: 13,
    color: "#94a3b8",
    lineHeight: 1.5,
  },
  messageCard: {
    borderRadius: 12,
    padding: 14,
    border: "1px solid #232c3d",
  },
  userCard: {
    background: "#172033",
    alignSelf: "flex-end",
    maxWidth: "82%",
  },
  assistantCard: {
    background: "#0d121b",
    maxWidth: "95%",
  },
  messageHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    fontSize: 12,
    marginBottom: 6,
  },
  timestamp: {
    fontSize: 11,
    color: "#64748b",
  },
  messageBody: {
    margin: 0,
    fontSize: 13,
    lineHeight: 1.55,
    whiteSpace: "pre-wrap",
    color: "#e2e8f0",
  },
  sourcesWrap: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  sourceChip: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 2,
    padding: "7px 10px",
    borderRadius: 9,
    border: "1px solid #2a354b",
    background: "#141c2b",
    color: "#e2e8f0",
    cursor: "pointer",
    textAlign: "left",
  },
  sourceChipSelected: {
    borderColor: "#818cf8",
    background: "rgba(99, 102, 241, 0.16)",
  },
  sourceFile: {
    fontSize: 11,
    fontWeight: 700,
    color: "#f8fafc",
  },
  sourceMeta: {
    fontSize: 10,
    color: "#94a3b8",
  },
  loadingBanner: {
    fontSize: 12,
    color: "#a5b4fc",
    padding: "8px 12px",
    borderRadius: 8,
    background: "rgba(99, 102, 241, 0.1)",
  },
  composerForm: {
    display: "flex",
    gap: 10,
    marginTop: "auto",
  },
  composerInput: {
    flex: 1,
    background: "#0c1018",
    border: "1px solid #283247",
    borderRadius: 10,
    padding: "11px 14px",
    color: "#f8fafc",
    fontSize: 13,
  },
  sendBtn: {
    padding: "11px 20px",
  },
  successBox: {
    marginTop: 10,
    padding: "9px 12px",
    borderRadius: 9,
    fontSize: 12,
    background: "rgba(16, 185, 129, 0.12)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    color: "#6ee7b7",
  },
  errorBox: {
    marginTop: 10,
    padding: "9px 12px",
    borderRadius: 9,
    fontSize: 12,
    background: "rgba(239, 68, 68, 0.12)",
    border: "1px solid rgba(239, 68, 68, 0.35)",
    color: "#fca5a5",
  },
};
