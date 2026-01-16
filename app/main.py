from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.endpoints import auth, items
from app.core import database
from app.models import user, item, tenant
from app.api import deps
from app.crud import user as crud_user
from app.schemas import user as user_schemas

# Create tables
# Importing models ensures they are registered with Base.metadata
database.Base.metadata.create_all(bind=database.engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, tags=["auth"])
app.include_router(items.router, prefix="/items", tags=["items"])

@app.on_event("startup")
def create_initial_user():
    db = database.SessionLocal()
    user = crud_user.get_user_by_email(db, "admin@example.com")
    if not user:
        # Create default tenant using register_company logic manually to ensure integrity
        new_tenant = tenant.Tenant(name="Default Workspace", status="ACTIVE")
        db.add(new_tenant)
        db.commit()
        db.refresh(new_tenant)
        
        user_in = user_schemas.UserCreate(email="admin@example.com", password="password123", role="ADMIN")
        crud_user.create_user(db, user_in, tenant_id=new_tenant.id)
    db.close()
