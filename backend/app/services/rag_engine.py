from typing import List, Tuple
import httpx
from sqlalchemy.orm import Session
from app.core.config import settings
from app.models.database import DocumentChunk, Document


def embed_text(text: str) -> List[float]:
    url = f"{settings.OLLAMA_BASE_URL}/api/embeddings"
    payload = {"model": settings.EMBEDDING_MODEL, "prompt": text}
    with httpx.Client(timeout=60.0) as client:
        resp = client.post(url, json=payload)
        resp.raise_for_status()
        return resp.json()["embedding"]


def allowed_departments_for_role(role: str) -> List[str]:
    role_upper = (role or "").upper()
    if role_upper == "ADMIN":
        return ["ADMIN", "IT", "HR", "PUBLIC"]
    return [role_upper, "PUBLIC"]


def retrieve_chunks(
    db: Session, question: str, role: str, top_k: int = 4
) -> List[Tuple[DocumentChunk, str, float]]:
    query_embedding = embed_text(question)
    allowed_depts = allowed_departments_for_role(role)

    distance_expr = DocumentChunk.embedding.cosine_distance(query_embedding)
    rows = (
        db.query(DocumentChunk, Document.filename, distance_expr.label("distance"))
        .join(Document, DocumentChunk.document_id == Document.id)
        .filter(DocumentChunk.department.in_(allowed_depts))
        .order_by(distance_expr.asc())
        .limit(top_k)
        .all()
    )
    return [(chunk, filename, float(dist)) for chunk, filename, dist in rows]


def generate_rag_answer(db: Session, question: str, role: str):
    retrieved = retrieve_chunks(db, question, role, top_k=4)
    if not retrieved:
        return (
            "Aucune information autorisée n'a été trouvée dans les documents accessibles pour votre rôle.",
            [],
        )

    context_blocks = []
    sources = []
    for chunk, filename, distance in retrieved:
        context_blocks.append(
            f"[Source: {filename} | Page {chunk.page_number} | Dept: {chunk.department}]\n{chunk.content}"
        )
        sources.append(
            {
                "filename": filename,
                "page_number": chunk.page_number,
                "department": chunk.department,
                "relevance": round(max(0.0, 1.0 - distance), 3),
                "excerpt": chunk.content[:220],
            }
        )

    system_prompt = (
        "Tu es un assistant IA d'entreprise. Réponds UNIQUEMENT à partir du contexte fourni. "
        "Si l'information n'est pas présente dans le contexte, indique clairement que tu ne sais pas "
        "ou que la donnée n'est pas disponible dans le périmètre autorisé. Cite le nom du document et la page."
    )
    user_prompt = f"Contexte :\n\n" + "\n\n---\n\n".join(context_blocks) + f"\n\nQuestion : {question}"

    url = f"{settings.OLLAMA_BASE_URL}/api/chat"
    payload = {
        "model": settings.LLM_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "stream": False,
    }
    with httpx.Client(timeout=120.0) as client:
        resp = client.post(url, json=payload)
        resp.raise_for_status()
        answer = resp.json().get("message", {}).get("content", "").strip()

    return answer, sources