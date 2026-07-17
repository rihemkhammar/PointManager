# 🏆 Pointiva

Plateforme web de gestion de pointage et de récompenses pour employés.

---

## Stack technique

*Frontend*
- Reactjs + Vite
- Tailwind CSS
- React Router v6
- React Icons

*Backend*
- Flask 3.0
- Flask-JWT-Extended
- PyMySQL

*Base de données*
- MySQL + phpMyAdmin

---

## Prérequis

- Node.js 18+
- Python 3.11+
- MySQL (local ou Docker)

---

## Installation

### 1. Cloner le projet

bash
git clone https://github.com/ton-user/pointiva.git
cd pointiva


### 2. Backend

bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt


Créer un fichier .env dans backend/ :

env
DATABASE_URL=mysql+pymysql://user:password@localhost:3306/pointiva_db
JWT_SECRET_KEY=ta_clef_secrete


Lancer le serveur :

bash
python run.py


API disponible sur http://localhost:5000

### 3. Frontend

bash
cd frontend
npm install


Créer un fichier .env dans frontend/ :

env
VITE_API_URL=http://localhost:5000


Lancer l'application :

bash
npm run dev


Application disponible sur http://localhost:5173
