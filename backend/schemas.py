from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

# --- SubTask ---
class SubTaskBase(BaseModel):
    title: str
    sql_query: str
    order: int

class SubTaskCreate(SubTaskBase):
    pass

class SubTaskUpdate(BaseModel):
    title: Optional[str] = None
    sql_query: Optional[str] = None
    order: Optional[str] = None

class SubTask(SubTaskBase):
    id: int
    parent_id: int

    class Config:
        from_attributes = True

# --- Task ---
class TaskBase(BaseModel):
    title: str
    occurrence: str
    description: Optional[str] = None
    concerned_person: Optional[str] = None
    sql_code: Optional[str] = None

class TaskCreate(TaskBase):
    subtasks: Optional[List[SubTaskCreate]] = []

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    occurrence: Optional[str] = None
    description: Optional[str] = None
    concerned_person: Optional[str] = None
    sql_code: Optional[str] = None
    subtasks: Optional[List[SubTaskCreate]] = None

class Task(TaskBase):
    id: int
    created_at: datetime
    updated_at: datetime
    subtasks: List[SubTask] = []

    class Config:
        from_attributes = True

# --- SQLTable ---
class SQLTableBase(BaseModel):
    name: str
    description: Optional[str] = None

class SQLTableCreate(SQLTableBase):
    pass

class SQLTableUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class SQLTable(SQLTableBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
