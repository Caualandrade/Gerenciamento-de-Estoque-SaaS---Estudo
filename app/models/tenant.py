from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship
from app.core.database import Base

class Tenant(Base):
    __tablename__ = "tenants"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    status = Column(String, default="PENDING")  # PENDING, ACTIVE
    
    users = relationship("User", back_populates="tenant")
    items = relationship("Item", back_populates="tenant")
