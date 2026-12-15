# Enterprise AI Assistant (RAG + RBAC)

Assistant conversationnel d'entreprise **100 % local sur la brique IA**, combinant recherche sémantique (**RAG**), contrôle d'accès strict par département (**RBAC + JWT**), ingestion documentaire en direct et déploiement conteneurisé via **Docker Compose**.

---

## Problème & Solution

### Problème
Dans une entreprise, les connaissances internes (procédures IT, grilles salariales RH, chartes, notes opérationnelles) sont dispersées dans des fichiers `.pdf` et `.txt`. Déployer un assistant IA générique pose deux risques majeurs :
1. **Confidentialité & souveraineté des données** : envoyer des documents sensibles vers des API cloud externes expose les informations internes.
2. **Cloisonnement des accès (RBAC)** : sans filtrage strict par rôle, un collaborateur d'un département peut obtenir des réponses issues de documents confidentiels d'un autre service.

### Solution
* **IA 100 % locale (Ollama)** : vectorisation via `nomic-embed-text` et génération ancrée via `llama3.2`, sans dépendance ni fuite vers des API externes.
* **Sécurité RBAC pré-recherche** : authentification par jeton **JWT** et restriction départementale (`ADMIN`, `IT`, `HR`, `PUBLIC`) appliquée directement au niveau des requêtes vectorielles `pgvector` avant toute génération LLM.
* **Traçabilité & sources vérifiables** : chaque réponse affiche les documents sources (nom du fichier, page, département, score de pertinence) avec inspection complète de l'extrait sélectionné.
* **Ingestion en direct** : upload de fichiers `.pdf` et `.txt` par département depuis l'interface web (`POST /api/docs/upload`).

---

## Architecture & Stack Technique

```text
┌───────────────────────────┐      HTTP / JWT      ┌──────────────────────────────────┐
│  Frontend (Port 5173)     │ ───────────────────► │  Backend API (Port 8000)         │
│  React + TypeScript       │                      │  FastAPI + SQLAlchemy + JWT/RBAC │
│  Build Vite + Nginx       │ ◄─────────────────── │  Ingestion & Moteur RAG          │
└───────────────────────────┘   Réponse + Sources  └───────────┬──────────────┬───────┘
                                                               │              │
                                  SQL + pgvector               │              │ HTTP (host.docker.internal)
                                  (Port 5432)                  ▼              ▼
                                                   ┌────────────────┐  ┌──────────────────────────┐
                                                   │ PostgreSQL 16  │  │ Ollama (Hôte local)      │
                                                   │ + pgvector     │  │ - nomic-embed-text       │
                                                   │                │  │ - llama3.2               │
                                                   └────────────────┘  └──────────────────────────┘
```

### Technologies utilisées
* **Backend :** Python 3.11, FastAPI, SQLAlchemy, `psycopg[binary]`, PyJWT / authentification Bearer JWT.
* **Base de données vectorielle :** PostgreSQL 16 avec l'extension `pgvector` (`pgvector/pgvector:pg16`).
* **IA locale :** Ollama (`nomic-embed-text` pour les embeddings, `llama3.2` pour la génération).
* **Frontend :** React, TypeScript, Vite, build multi-stage Node 22 + Nginx 1.27 (`nginx:1.27-alpine`).
* **DevOps :** Docker & Docker Compose (`db`, `backend`, `frontend`).

---

## Structure du projet

```text
enterprise-ai-assistant/
├── docker-compose.yml          # Orchestration des conteneurs db, backend et frontend
├── demo_data/                  # Données et script de seed (utilisateurs et documents démo)
├── backend/
│   ├── Dockerfile              # Image Python FastAPI
│   ├── requirements.txt        # Dépendances Python
│   └── app/
│       ├── main.py             # Point d'entrée FastAPI, CORS, /health et routers
│       ├── core/               # Configuration (.env) et sécurité JWT/RBAC
│       ├── models/             # Modèles SQLAlchemy & colonnes vectorielles pgvector
│       ├── api/                # Endpoints /api/auth, /api/docs et /api/chat
│       └── services/           # Pipeline d'ingestion (.pdf/.txt) et moteur RAG
└── frontend/
    ├── Dockerfile              # Build multi-stage (Vite -> Nginx)
    ├── package.json            # Dépendances frontend
    └── src/
        ├── api.ts              # Client HTTP typé vers l'API FastAPI
        └── App.tsx             # Interface Enterprise (login RBAC, upload, chat, citations)
```

---

## Installation & Démarrage rapide

### 1. Prérequis
* **Docker** et **Docker Compose** (Docker Desktop démarré).
* **Ollama** installé et lancé sur la machine hôte avec les deux modèles requis :

```bash
ollama pull nomic-embed-text
ollama pull llama3.2
ollama list
```

### 2. Lancer la stack complète

```bash
git clone [https://github.com/dislas4/enterprise-ai-assistant.git](https://github.com/dislas4/enterprise-ai-assistant.git)
cd enterprise-ai-assistant
docker compose up --build -d
```

Vérifier l'état des services :

```bash
docker compose ps
curl -s http://localhost:8000/health
curl -s -I http://localhost:5173 | head -n 1
```

* **Interface web :** `http://localhost:5173`
* **API FastAPI & Swagger UI :** `http://localhost:8000/docs`

### 3. Initialiser les données de démonstration (Seed)

Si la base est vierge, peupler les comptes et documents de référence :

```bash
docker compose exec backend python /demo_data/seed.py
```

---

## Comptes de démonstration & Matrice RBAC

| Profil | Email | Mot de passe | Rôle | Périmètre documentaire autorisé |
| :--- | :--- | :--- | :--- | :--- |
| **Alice Tech** | `alice.it@corp.com` | `Password123!` | `IT` | `IT` + `PUBLIC` |
| **Bob RH** | `bob.hr@corp.com` | `Password123!` | `HR` | `HR` + `PUBLIC` |
| **Claire Admin** | `admin@corp.com` | `Password123!` | `ADMIN` | `ADMIN` + `IT` + `HR` + `PUBLIC` |

### Scénarios de validation RBAC
1. **Alice (`IT`)** pose *"Quelle est la procédure lorsqu'un serveur est indisponible ?"* → Accède à `Procedure_Incident_IT.pdf` (`[IT]`). Sur *"Quelle est la grille salariale 2026 ?"* → Aucune donnée RH divulguée.
2. **Bob (`HR`)** pose *"Quelle est la grille salariale 2026 ?"* → Accède à `Grille_Salariale_2026.pdf` (`[HR]`). Sur la procédure d'incident serveur → Aucune donnée IT divulguée.
3. **Claire (`ADMIN`)** accède simultanément aux documents `PUBLIC`, `IT` et `HR` et peut inspecter chaque extrait et son score de pertinence.

---

## État du projet (MVP) & Roadmap V2

* **Statut actuel :** MVP fonctionnel, testé de bout en bout et conteneurisé (`db`, `backend`, `frontend`).
* **Pistes d'évolution (V2) :**
  * Suite de tests automatisés (`pytest`) et intégration continue (GitHub Actions).
  * Persistance de l'historique des conversations en base PostgreSQL.
  * Streaming des réponses token par token dans l'interface.
  * Gestion avancée des documents et utilisateurs depuis un panneau d'administration.
