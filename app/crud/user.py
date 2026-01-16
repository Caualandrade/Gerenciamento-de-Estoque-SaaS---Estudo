from sqlalchemy.orm import Session
from app.models import user as models
from app.models import tenant as tenant_models
from app.schemas import user as schemas
from app.core import security

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def get_users(db: Session, tenant_id: int, skip: int = 0, limit: int = 100):
    return db.query(models.User).filter(models.User.tenant_id == tenant_id).offset(skip).limit(limit).all()

def create_user(db: Session, user: schemas.UserCreate, tenant_id: int):
    hashed_password = security.get_password_hash(user.password)
    db_user = models.User(
        email=user.email, 
        hashed_password=hashed_password, 
        tenant_id=tenant_id,
        role=user.role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def register_company(db: Session, register_data: schemas.UserRegister):
    # 1. Create Pending Tenant
    new_tenant = tenant_models.Tenant(name=register_data.company_name, status="PENDING")
    db.add(new_tenant)
    db.commit()
    db.refresh(new_tenant)

    # 2. Create Admin User
    hashed_password = security.get_password_hash(register_data.password)
    db_user = models.User(
        email=register_data.email,
        hashed_password=hashed_password,
        tenant_id=new_tenant.id,
        role="ADMIN"
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    return db_user
