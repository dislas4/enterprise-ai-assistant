import os
import sys
import httpx

sys.path.insert(0, "/app")
sys.path.append(os.path.join(os.path.dirname(__file__), "..", "backend"))

from app.core.config import settings
from app.core.security import get_password_hash
from app.models.database import SessionLocal, init_db, User, Document, DocumentChunk
from app.services.ingestion import chunk_text


def get_embedding_safe(text: str):
    url = f"{settings.OLLAMA_BASE_URL}/api/embeddings"
    payload = {"model": settings.EMBEDDING_MODEL, "prompt": text}
    with httpx.Client(timeout=60.0) as client:
        resp = client.post(url, json=payload)
        resp.raise_for_status()
        return resp.json()["embedding"]


def seed():
    init_db()
    db = SessionLocal()

    try:
        users_data = [
            ("admin@corp.com", "Claire Admin", "Admin123!", "ADMIN"),
            ("alice.it@corp.com", "Alice Tech", "ItPass123!", "IT"),
            ("bob.hr@corp.com", "Bob RH", "HrPass123!", "HR"),
        ]

        users_by_email = {}
        for email, name, pwd, role in users_data:
            user = db.query(User).filter(User.email == email).first()
            if not user:
                user = User(
                    email=email,
                    full_name=name,
                    hashed_password=get_password_hash(pwd),
                    role=role,
                )
                db.add(user)
                db.flush()
            users_by_email[email] = user

        docs_data = [
            {
                "filename": "Procedure_Incident_IT.pdf",
                "department": "IT",
                "owner_email": "alice.it@corp.com",
                "pages": [
                    (
                        4,
                        "Procedure IT-014 — Serveur indisponible : "
                        "1. Verifier la disponibilite reseau du serveur (ping / monitoring). "
                        "2. Consulter les journaux systeme (/var/log/syslog). "
                        "3. Identifier l'origine de l'incident (CPU, RAM, disque ou reseau). "
                        "4. Informer l'equipe infrastructure et ouvrir un ticket prioritaire.",
                    )
                ],
            },
            {
                "filename": "Grille_Salariale_2026.pdf",
                "department": "HR",
                "owner_email": "bob.hr@corp.com",
                "pages": [
                    (
                        2,
                        "Politique de remuneration RH 2026 (confidentiel) : "
                        "Developpeur Junior : 38k - 43k EUR brut/an. "
                        "Ingenieur IA / Data : 45k - 55k EUR brut/an. "
                        "Les revues salariales ont lieu chaque trimestre avec le manager et les RH.",
                    )
                ],
            },
            {
                "filename": "Charte_Teletravail.pdf",
                "department": "PUBLIC",
                "owner_email": "admin@corp.com",
                "pages": [
                    (
                        1,
                        "Charte du teletravail : "
                        "Les collaborateurs peuvent effectuer jusqu'a 2 jours de teletravail par semaine "
                        "avec validation du manager. Une indemnite forfaitaire s'applique selon l'accord interne.",
                    )
                ],
            },
        ]

        for item in docs_data:
            existing_doc = (
                db.query(Document).filter(Document.filename == item["filename"]).first()
            )
            if existing_doc:
                continue

            owner = users_by_email[item["owner_email"]]
            doc = Document(
                filename=item["filename"],
                department=item["department"],
                uploaded_by=owner.id,
            )
            db.add(doc)
            db.flush()

            for page_num, text_content in item["pages"]:
                for idx, segment in enumerate(chunk_text(text_content)):
                    emb = get_embedding_safe(segment)
                    chunk = DocumentChunk(
                        document_id=doc.id,
                        page_number=page_num,
                        chunk_index=idx,
                        content=segment,
                        department=item["department"],
                        embedding=emb,
                    )
                    db.add(chunk)

        db.commit()
        print("Seed terminé avec succès : utilisateurs (ADMIN, IT, HR) et documents indexés.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
