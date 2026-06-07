# backend/main.py
# Part 4: parse pipeline → num_nodes, num_edges, is_dag
# Enhanced: source_nodes, sink_nodes, isolated_nodes, cycle_path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any, Dict, List, Optional

app = FastAPI(title="VectorShift Pipeline API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"Ping": "Pong"}


class Pipeline(BaseModel):
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]


def analyse_pipeline(nodes: list, edges: list) -> dict:
    """
    Returns:
      num_nodes, num_edges, is_dag,
      source_nodes  (in-degree 0),
      sink_nodes    (out-degree 0),
      isolated_nodes(degree 0),
      cycle_path    (list of node ids forming a cycle, or [])
    """
    node_ids = [n["id"] for n in nodes]
    id_set   = set(node_ids)

    # Build adjacency + degree maps
    adj:       Dict[str, List[str]] = {nid: [] for nid in node_ids}
    in_degree: Dict[str, int]       = {nid: 0  for nid in node_ids}
    out_degree:Dict[str, int]       = {nid: 0  for nid in node_ids}

    for edge in edges:
        src, tgt = edge.get("source"), edge.get("target")
        if src in id_set and tgt in id_set:
            adj[src].append(tgt)
            out_degree[src] += 1
            in_degree[tgt]  += 1

    # Kahn's algorithm — DAG check
    queue   = [nid for nid, d in in_degree.items() if d == 0]
    visited = 0
    in_deg  = dict(in_degree)   # working copy

    while queue:
        node = queue.pop()
        visited += 1
        for nb in adj[node]:
            in_deg[nb] -= 1
            if in_deg[nb] == 0:
                queue.append(nb)

    is_dag = visited == len(node_ids)

    # Find a cycle path via DFS (only when not a DAG)
    cycle_path: List[str] = []
    if not is_dag:
        color  = {nid: 0 for nid in node_ids}   # 0=white,1=gray,2=black
        path: List[str] = []

        def dfs(u: str) -> bool:
            color[u] = 1
            path.append(u)
            for v in adj[u]:
                if color[v] == 1:                # back-edge found
                    idx = path.index(v)
                    cycle_path.extend(path[idx:] + [v])
                    return True
                if color[v] == 0 and dfs(v):
                    return True
            path.pop()
            color[u] = 2
            return False

        for nid in node_ids:
            if color[nid] == 0:
                if dfs(nid):
                    break

    source_nodes   = [nid for nid in node_ids if in_degree[nid] == 0 and out_degree[nid] > 0]
    sink_nodes     = [nid for nid in node_ids if out_degree[nid] == 0 and in_degree[nid] > 0]
    isolated_nodes = [nid for nid in node_ids if in_degree[nid] == 0 and out_degree[nid] == 0]

    return {
        "num_nodes":      len(node_ids),
        "num_edges":      len(edges),
        "is_dag":         is_dag,
        "source_nodes":   len(source_nodes),
        "sink_nodes":     len(sink_nodes),
        "isolated_nodes": len(isolated_nodes),
        "cycle_path":     cycle_path,
    }


@app.post("/pipelines/parse")
def parse_pipeline(pipeline: Pipeline):
    return analyse_pipeline(pipeline.nodes, pipeline.edges)
