from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import auth, health, me

app = FastAPI(title="Second Brain API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,  # needed for the httpOnly refresh cookie
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers are added here as they are built (auth, notes, ...).
app.include_router(health.router)
app.include_router(auth.router)
app.include_router(me.router)
