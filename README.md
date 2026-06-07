# VectorShift — Frontend Technical Assessment

A visual pipeline builder built with **React**, **ReactFlow**, and **FastAPI**.  
Drag, connect, and analyse data-flow graphs with real-time DAG validation.

---

## Features

| Feature | Details |
|---|---|
| **Node Abstraction** | Single `BaseNode` component used by all 9 node types |
| **Dynamic Text Node** | Auto-resizes as you type; `{{ var }}` syntax creates labelled input handles |
| **5 New Nodes** | Prompt Template, Filter, Merge, Router, Note |
| **Connection Rules** | Invalid connections silently rejected (Input/Text → LLM → Output) |
| **Backend DAG Check** | Kahn's algorithm; returns num_nodes, num_edges, is_dag, source/sink/isolated counts, cycle path |
| **Toast Notifications** | Success/error/info/warn — no browser `alert()` |
| **Save / Load** | Browser localStorage + JSON export/import |
| **Keyboard Shortcuts** | Del, Ctrl+S, Ctrl+D, Ctrl+Z, Ctrl+A |
| **Unit Tests** | 13 backend tests + 8 frontend parser tests |

---

## Architecture

```
frontend/src/
├── nodes/
│   ├── BaseNode.js          ← single shell for all nodes
│   ├── inputNode.js
│   ├── outputNode.js
│   ├── llmNode.js
│   ├── textNode.js          ← dynamic resize + {{ var }} handles
│   ├── promptTemplateNode.js
│   ├── filterNode.js
│   ├── mergeNode.js
│   ├── routerNode.js
│   └── noteNode.js
├── components/
│   └── Toast.js             ← toast notification system
├── store.js                 ← Zustand global state + save/load
├── ui.js                    ← ReactFlow canvas + keyboard shortcuts
├── toolbar.js               ← sidebar with draggable nodes
├── submit.js                ← pipeline submit + save/load/export/import
└── App.js

backend/
├── main.py                  ← FastAPI + DAG analysis
├── requirements.txt
└── tests/
    └── test_pipeline.py     ← 13 pytest unit tests
```

---

## Setup

### Frontend

```bash
cd frontend
npm install
npm start
# Opens on http://localhost:3000
```

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
# Runs on http://localhost:8000
```

### Run Backend Tests

```bash
cd backend
pytest tests/ -v
```

### Run Frontend Tests

```bash
cd frontend
npm test
```

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `Del` / `Backspace` | Delete selected nodes or edges |
| `Ctrl+S` | Save pipeline to browser storage |
| `Ctrl+D` | Duplicate selected node |
| `Ctrl+Z` | Undo last action |
| `Ctrl+A` | Select all nodes |
| `Scroll` | Zoom in / out |
| `Space + drag` | Pan canvas |

---

## Pipeline Rules

Connections are validated before being accepted:

```
Input  ──┐
Text   ──┼──▶  LLM  ──▶  Output
          │
PromptTemplate ─▶ LLM
Filter / Merge / Router (intermediate nodes)
```

---

## Backend API

### `POST /pipelines/parse`

**Request**
```json
{ "nodes": [...], "edges": [...] }
```

**Response**
```json
{
  "num_nodes":      4,
  "num_edges":      3,
  "is_dag":         true,
  "source_nodes":   1,
  "sink_nodes":     1,
  "isolated_nodes": 0,
  "cycle_path":     []
}
```
