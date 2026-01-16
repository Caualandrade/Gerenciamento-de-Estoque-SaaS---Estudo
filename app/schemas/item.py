from typing import Optional
from datetime import date
from pydantic import BaseModel

class ItemBase(BaseModel):
    title: str
    description: Optional[str] = None
    price: float
    stock: int
    validity: date
    status: bool = True

class ItemCreate(ItemBase):
    pass

class Item(ItemBase):
    id: int
    tenant_id: int

    class Config:
        from_attributes = True
