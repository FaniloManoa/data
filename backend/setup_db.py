import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

# --- METTEZ VOTRE MOT DE PASSE ICI ---
PASSWORD = "VOTRE_MOT_DE_PASSE"
# -------------------------------------

def create_database():
    # Connexion a la base par defaut 'postgres' pour creer 'task_db'
    try:
        conn = psycopg2.connect(
            dbname='postgres', 
            user='postgres', 
            password='1234', 
            host='localhost'
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cur = conn.cursor()
        
        # Verifie si la base existe
        cur.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = 'task_db'")
        exists = cur.fetchone()
        
        if not exists:
            print("Creation de la base de donnees 'task_db'...")
            cur.execute("CREATE DATABASE task_db")
        else:
            print("La base de donnees 'task_db' existe deja.")
            
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Erreur lors de la connexion ou creation de la base : {e}")

if __name__ == "__main__":
    create_database()
