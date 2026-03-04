from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    occurrence = Column(String)
    description = Column(String, nullable=True)
    concerned_person = Column(String, nullable=True)
    sql_code = Column(String, nullable=True) # Optional for multi-step tasks
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationship to sub-tasks
    subtasks = relationship("SubTask", back_populates="parent", cascade="all, delete-orphan")

class SubTask(Base):
    __tablename__ = "subtasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    sql_query = Column(String)
    order = Column(Integer)
    parent_id = Column(Integer, ForeignKey("tasks.id"))

    parent = relationship("Task", back_populates="subtasks")

class SQLTable(Base):
    __tablename__ = "sql_tables"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    description = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
