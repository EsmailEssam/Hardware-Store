from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI

# Import routers
from routes.voice_router import voice_router
from routes.products_router import router as products_router

app = FastAPI(
    title="TechHaven PC Store API",
    description="Hardware store API with voice agent for PC building assistance",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(voice_router)
app.include_router(products_router)