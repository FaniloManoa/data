from sqlalchemy.orm import Session
from . import models, schemas
from datetime import datetime

def get_tasks(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Task).offset(skip).limit(limit).all()

def create_task(db: Session, task: schemas.TaskCreate):
    db_task = models.Task(
        title=task.title, 
        occurrence=task.occurrence,
        description=task.description,
        concerned_person=task.concerned_person,
        sql_code=task.sql_code
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

def update_task(db: Session, task_id: int, task: schemas.TaskUpdate):
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if db_task:
        if task.title:
            db_task.title = task.title
        if task.occurrence:
            db_task.occurrence = task.occurrence
        if task.description is not None:
            db_task.description = task.description
        if task.concerned_person is not None:
            db_task.concerned_person = task.concerned_person
        if task.sql_code is not None:
            db_task.sql_code = task.sql_code
        
        # Explicitly update updated_at just in case onupdate is not triggered by some drivers
        db_task.updated_at = datetime.utcnow()
        
        db.commit()
        db.refresh(db_task)
    return db_task

def delete_task(db: Session, task_id: int):
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if db_task:
        db.delete(db_task)
        db.commit()
    return db_task
