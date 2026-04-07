from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import grid, chat
import config  # triggers firebase + gemini init

app = FastAPI(title="LumenGrid API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(grid.router, prefix="/grid")
app.include_router(chat.router, prefix="/chat")

@app.get("/")
def root():
    return {"status": "LumenGrid online"}