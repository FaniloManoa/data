# QueryFlow - Dashboard d'extraction SQL

QueryFlow est une workstation moderne pour gérer, stocker et visualiser vos requêtes SQL et workflows d'extraction de données.

## 🚀 Installation Rapide

### 1. Prérequis
- **Python 3.10+**
- **Node.js 18+**
- **pnpm** (ou npm/yarn)

### 2. Backend (FastAPI)
```bash
# Aller dans le dossier backend
cd backend

# Créer l'environnement virtuel
python -m venv venv
./venv/Scripts/activate  # Windows
# source venv/bin/activate # Linux/Mac

# Installer les dépendances
pip install -r requirements.txt

# Initialiser la base de données (SQLite par défaut)
python setup_db.py

# Lancer le serveur
uvicorn main:app --reload
```
Le backend sera disponible sur : `http://localhost:8000`

### 3. Frontend (React + Vite + Tailwind)
```bash
# Aller dans le dossier frontend
cd frontend

# Installer les dépendances
pnpm install

# Lancer l'application
pnpm run dev
```
L'application sera disponible sur : `http://localhost:5173` (ou 5174)

## 🛠️ Technologies
- **Frontend**: React, TypeScript, Tailwind CSS, Recharts, Framer Motion.
- **Backend**: FastAPI, SQLAlchemy, SQLite (développement) / PostgreSQL (production).
- **Design**: Premium Dark Mode, Glassmorphism.

## 📁 Structure du Projet
- `/frontend` : Application React (Vite).
- `/backend` : API REST (FastAPI).
- `setup_db.py` : Script d'initialisation de la base de données.
