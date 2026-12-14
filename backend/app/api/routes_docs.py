from io import BytesIO
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from pypdf import PdfReader
from sqlalchemy.orm import Session
from app.api.routes_auth import get_current_user, get_db
from app.models.database import Document, DocumentChunk, User
from app.services.ingestion import chunk_text
from app.services.rag_engine import allowed_departments_for_role, embed_text

router = APIRouter(prefix="/api/docs", tags=["docs"])


@router.get("/")
def list_documents(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    allowed = allowed_departments_for_role(current_user.role)
    docs = (
        db.query(Document)
        .filter(Document.department.in_(allowed))
        .order_by(Document.id.desc())
        .all()
    )
    return [
        {
            "id": d.id,
            "filename": d.filename,
            "department": d.department,
            "created_at": d.created_at,
        }
        for d in docs
    ]


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    department: str = Form("PUBLIC"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    dept = department.upper()
    if dept not in {"IT", "HR", "PUBLIC", "ADMIN"}:
        raise HTTPException(status_code=400, detail="Département invalide")

    if current_user.role.upper() != "ADMIN" and dept != current_user.role.upper() and dept != "PUBLIC":
        raise HTTPException(
            status_code=403,
            detail="Vous ne pouvez publier que dans votre département ou en PUBLIC",
        )

    raw_bytes = await file.read()
    pages_text = []

    if file.filename.lower().endswith(".pdf"):
        reader = PdfReader(BytesIO(raw_bytes))
        for idx, page in enumerate(reader.pages, start=1):
            txt = page.extract_text() or ""
            if txt.strip():
                pages_text.append((idx, txt))
    else:
        decoded = raw_bytes.decode("utf-8", errors="ignore")
        if decoded.strip():
            pages_text.append((1, decoded))

    if not pages_text:
        raise HTTPException(status_code=400, detail="Aucun texte extractible dans le fichier")

    doc = Document(
        filename=file.filename,
        department=dept,
        uploaded_by=current_user.id,
    )
    db.add(doc)
    db.flush()

    total_chunks = 0
    for page_num, txt in pages_text:
        for chunk_idx, segment in enumerate(chunk_text(txt)):
            emb = embed_text(segment)
            db.add(
                DocumentChunk(
                    document_id=doc.id,
                    page_number=page_num,
                    chunk_index=chunk_idx,
                    content=segment,
                    department=dept,
                    embedding=emb,
                )
            )
            total_chunks += 1

    db.commit()
    db.refresh(doc)
    return {"id": doc.id, "filename": doc.filename, "department": doc.department, "chunks": total_chunks}