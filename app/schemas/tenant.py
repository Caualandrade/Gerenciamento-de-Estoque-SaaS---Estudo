from pydantic import BaseModel

class TenantBase(BaseModel):
    name: str

class TenantCreate(TenantBase):
    pass

class Tenant(TenantBase):
    id: int
    status: str

    class Config:
        from_attributes = True
