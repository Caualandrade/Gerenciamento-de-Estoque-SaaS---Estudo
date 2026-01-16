from sqlalchemy.orm import Session
from app.models import item as models
from app.schemas import item as schemas

def get_item(db: Session, item_id: int, tenant_id: int):
    return db.query(models.Item).filter(models.Item.id == item_id, models.Item.tenant_id == tenant_id).first()

def get_items(db: Session, tenant_id: int, skip: int = 0, limit: int = 100):
    return db.query(models.Item).filter(models.Item.tenant_id == tenant_id).offset(skip).limit(limit).all()

def create_item(db: Session, item: schemas.ItemCreate, tenant_id: int):
    db_item = models.Item(**item.dict(), tenant_id=tenant_id)
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item

def delete_item(db: Session, item_id: int, tenant_id: int):
    db_item = db.query(models.Item).filter(models.Item.id == item_id, models.Item.tenant_id == tenant_id).first()
    if db_item:
        db.delete(db_item)
        db.commit()
    return db_item

def update_item(db: Session, item_id: int, item: schemas.ItemCreate, tenant_id: int):
    db_item = db.query(models.Item).filter(models.Item.id == item_id, models.Item.tenant_id == tenant_id).first()
    if db_item:
        for key, value in item.dict().items():
            setattr(db_item, key, value)
        db.commit()
        db.refresh(db_item)
    return db_item
