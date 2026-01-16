from typing import List
from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.api import deps
from app.core import security
from app.crud import user as crud_user
from app.schemas import user as schemas

router = APIRouter()

@router.post("/token", response_model=schemas.Token)
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(deps.get_db)
):
    user = crud_user.get_user_by_email(db, email=form_data.username)
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Check if tenant is active
    if user.tenant.status != "ACTIVE":
         raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is not active yet. Please contact support.",
        )

    access_token_expires = timedelta(minutes=security.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = security.create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/register", response_model=schemas.User)
def register(
    register_data: schemas.UserRegister,
    db: Session = Depends(deps.get_db)
):
    db_user = crud_user.get_user_by_email(db, email=register_data.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = crud_user.register_company(db, register_data)
    
    # Simulating Email Sending
    print(f"--- EMAIL TO SUPPORT ---")
    print(f"New company registered: {register_data.company_name}")
    print(f"Admin Email: {register_data.email}")
    print(f"Tenant ID: {user.tenant_id}")
    print(f"Please approve at /api/auth/approve/{user.tenant_id}")
    print(f"------------------------")

    return user

@router.post("/approve/{tenant_id}")
def approve_tenant(tenant_id: int, db: Session = Depends(deps.get_db)):
    # This should be protected by Super Admin credentials in real life
    from app.models import tenant as tenant_models
    tenant = db.query(tenant_models.Tenant).filter(tenant_models.Tenant.id == tenant_id).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")
    
    tenant.status = "ACTIVE"
    db.commit()
    return {"message": f"Tenant {tenant.name} approved successfully"}

@router.post("/users", response_model=schemas.User)
def create_user(
    user: schemas.UserCreate,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_user)
):
    if current_user.role != "ADMIN":
         raise HTTPException(status_code=403, detail="Only admins can create users")
    
    db_user = crud_user.get_user_by_email(db, email=user.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    return crud_user.create_user(db=db, user=user, tenant_id=current_user.tenant_id)

@router.get("/users", response_model=List[schemas.User])
def get_users(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_user)
):
    if current_user.role != "ADMIN":
         raise HTTPException(status_code=403, detail="Only admins can view users")
    return crud_user.get_users(db, tenant_id=current_user.tenant_id, skip=skip, limit=limit)
