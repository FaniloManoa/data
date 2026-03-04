from sqlalchemy.orm import Session
from . import models, schemas
from datetime import datetime

def get_tasks(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Task).offset(skip).limit(limit).all()

def get_task(db: Session, task_id: int):
    return db.query(models.Task).filter(models.Task.id == task_id).first()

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

    # Add subtasks if provided
    if task.subtasks:
        for sub_task_data in task.subtasks:
            db_subtask = models.SubTask(
                **sub_task_data.dict(),
                parent_id=db_task.id
            )
            db.add(db_subtask)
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
        
        # Handle subtasks update (Simpler approach: replace all if provided)
        if task.subtasks is not None:
            # Delete old ones
            db.query(models.SubTask).filter(models.SubTask.parent_id == task_id).delete()
            # Add new ones
            for sub_task_data in task.subtasks:
                db_subtask = models.SubTask(
                    **sub_task_data.dict(),
                    parent_id=db_task.id
                )
                db.add(db_subtask)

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

# --- SQLTable CRUD ---
def get_sql_tables(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.SQLTable).offset(skip).limit(limit).all()

def create_sql_table(db: Session, table: schemas.SQLTableCreate):
    db_table = models.SQLTable(**table.dict())
    db.add(db_table)
    db.commit()
    db.refresh(db_table)
    return db_table

def update_sql_table(db: Session, table_id: int, table: schemas.SQLTableUpdate):
    db_table = db.query(models.SQLTable).filter(models.SQLTable.id == table_id).first()
    if db_table:
        update_data = table.dict(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_table, key, value)
        db.commit()
        db.refresh(db_table)
    return db_table

def delete_sql_table(db: Session, table_id: int):
    db_table = db.query(models.SQLTable).filter(models.SQLTable.id == table_id).first()
    if db_table:
        db.delete(db_table)
        db.commit()
    return db_table
