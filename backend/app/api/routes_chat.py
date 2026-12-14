from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.api.routes_auth import get_current_user, get_db
from app.models.database import User
from app.services.rag_engine import generate_rag_answer

router = APIRouter(prefix="/api/chat", tags=["chat"])


class AskRequest(BaseModel):
    question: str


@router.post("/ask")
def ask_question(
    payload: AskRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    answer, sources = generate_rag_answer(db, payload.question, current_user.role)
    return {
        "answer": answer,
        "sources": sources,
        "user_role": current_user.role,
    }