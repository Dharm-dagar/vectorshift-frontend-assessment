// store.js
import { create } from 'zustand';
import { addEdge, applyNodeChanges, applyEdgeChanges, MarkerType } from 'reactflow';

const ALLOWED_CONNECTIONS = {
  customInput:    ['llm','text','promptTemplate','filter','merge','router'],
  text:           ['llm','promptTemplate','filter','merge','router'],
  llm:            ['customOutput','filter','merge','router'],
  promptTemplate: ['llm'],
  filter:         ['llm','customOutput','merge','router'],
  merge:          ['llm','customOutput'],
  router:         ['llm','customOutput','filter'],
  customOutput:   [],
  note:           [],
};

const isConnectionAllowed = (nodes, connection) => {
  const src = nodes.find(n => n.id === connection.source);
  const tgt = nodes.find(n => n.id === connection.target);
  if (!src || !tgt) return false;
  return (ALLOWED_CONNECTIONS[src.type] || []).includes(tgt.type);
};

const STORAGE_KEY = 'vectorshift_pipeline';

export const useStore = create((set, get) => ({
  nodes:   [],
  edges:   [],
  nodeIDs: {},

  getNodeID: (type) => {
    const ids = { ...get().nodeIDs };
    ids[type] = (ids[type] ?? 0) + 1;
    set({ nodeIDs: ids });
    return `${type}-${ids[type]}`;
  },

  addNode: (node) => set({ nodes: [...get().nodes, node] }),

  // ── ReactFlow change handlers ──────────────────────────────────
  // We apply changes AND persist selection state back into our store
  onNodesChange: (changes) => set({ nodes: applyNodeChanges(changes, get().nodes) }),
  onEdgesChange: (changes) => set({ edges: applyEdgeChanges(changes, get().edges) }),

  onConnect: (connection) => {
    if (!isConnectionAllowed(get().nodes, connection)) return;
    set({
      edges: addEdge({
        ...connection,
        type: 'smoothstep', animated: true,
        markerEnd: { type: MarkerType.Arrow, height: '20px', width: '20px' },
      }, get().edges),
    });
  },

  updateNodeField: (nodeId, fieldName, fieldValue) => {
    set({
      nodes: get().nodes.map(n =>
        n.id === nodeId ? { ...n, data: { ...n.data, [fieldName]: fieldValue } } : n
      ),
    });
  },

  // ── Select all nodes + edges ─────────────────────────────────────
  selectAll: () => {
    set({
      nodes: get().nodes.map(n => ({ ...n, selected: true })),
      edges: get().edges.map(e => ({ ...e, selected: true })),
    });
  },

  // ── Save / Load / Export / Import / Clear ───────────────────────
  savePipeline: () => {
    const { nodes, edges, nodeIDs } = get();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ nodes, edges, nodeIDs }));
  },

  loadPipeline: () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const { nodes, edges, nodeIDs } = JSON.parse(raw);
      set({ nodes: nodes || [], edges: edges || [], nodeIDs: nodeIDs || {} });
      return true;
    } catch { return false; }
  },

  exportPipeline: () => {
    const { nodes, edges } = get();
    const blob = new Blob([JSON.stringify({ nodes, edges }, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'pipeline.json'; a.click();
    URL.revokeObjectURL(url);
  },

  importPipeline: (jsonString) => {
    try {
      const { nodes, edges } = JSON.parse(jsonString);
      if (!Array.isArray(nodes) || !Array.isArray(edges)) return false;
      const nodeIDs = {};
      nodes.forEach(n => {
        const parts  = n.id.split(/-(?=\d+$)/);
        const parsed = parseInt(parts[1], 10);
        if (!isNaN(parsed)) nodeIDs[parts[0]] = Math.max(nodeIDs[parts[0]] || 0, parsed);
      });
      set({ nodes, edges, nodeIDs });
      return true;
    } catch { return false; }
  },

  clearPipeline: () => set({ nodes: [], edges: [], nodeIDs: {} }),
}));
