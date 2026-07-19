from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from routers import auth, upload, verify, groups, rankings, verifications, profile

app = FastAPI()

app.include_router(auth.router)
app.include_router(upload.router)
app.include_router(verify.router)
app.include_router(groups.router)
app.include_router(rankings.router)
app.include_router(verifications.router)
app.include_router(profile.router)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)