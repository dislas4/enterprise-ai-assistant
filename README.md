# Enterprise AI Assistant (RAG + RBAC)

Assistant IA d'entreprise local basé sur **RAG (Retrieval-Augmented Generation)** avec contrôle d'accès par rôle (**RBAC**), recherche vectorielle (**PostgreSQL + pgvector**), modèles locaux (**Ollama** : `llama3.2` et `nomic-embed-text`), backend **FastAPI** et frontend **React + TypeScript + Vite**.

## Architecture

- **Backend (`backend/`)** : FastAPI, authentification JWT (`python-jose`, `passlib`), filtrage départemental (`ADMIN`, `IT`, `HR`, `PUBLIC`) avant recherche cosinus dans `pgvector`, génération via `/api/chat` et ingestion `/api/docs`.
- **Base de données (`db`)** : PostgreSQL avec extension `vector` (`document_chunks`, `documents`, `users`).
- **LLM & Embeddings (`Ollama` sur l'hôte)** : `nomic-embed-text` pour les embeddings et `llama3.2` pour la réponse ancrée avec citations (`filename`, `page_number`, `department`, score).
- **Frontend (`frontend/`)** : React + TypeScript + Vite avec connexion rapide par rôle de démo, fil de discussion et cartes de sources.

## Démarrage rapide

### 1. Modèles Ollama (sur la machine hôte)
```bash
ollama pull nomic-embed-text
ollama pull llama3.2

Rôle,Email,Mot de passe,Périmètre documentaire
IT,alice.it@corp.com,ItPass123!,IT + PUBLIC
HR,bob.hr@corp.com,HrPass123!,HR + PUBLIC
ADMIN,admin@corp.com,Admin123!,"ADMIN, IT, HR, PUBLIC"

*Vérification :* `README.md` est enregistré à la racine de `~/enterprise-ai-assistant`.

---

### 3. Faire des commits explicites et pousser sur le dépôt distant

Vérifie d'abord la branche et le remote configuré :

```bash
cd ~/enterprise-ai-assistant
git branch -a
git remote -v