from fastapi import APIRouter
from pydantic import BaseModel
from config import db
from services.gemini import chat_with_grid

router = APIRouter()

class ChatRequest(BaseModel):
    question: str

@router.post("/")
async def chat(req: ChatRequest):
    grid_doc = db.collection("grid").document("current_state").get()
    grid_state = grid_doc.to_dict()

    log_docs = db.collection("dispatch_log").order_by(
        "timestamp", direction="DESCENDING"
    ).limit(5).stream()
    dispatch_log = [d.to_dict() for d in log_docs]

    answer = await chat_with_grid(req.question, grid_state, dispatch_log)
    return {"answer": answer}