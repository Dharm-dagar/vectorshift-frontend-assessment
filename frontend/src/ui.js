// ui.js
import { useState, useRef, useCallback, useEffect } from 'react';
import ReactFlow, {
  Controls, Background, MiniMap,
  useReactFlow, ReactFlowProvider,
  useKeyPress,
} from 'reactflow';
import { useStore } from './store';
import { shallow } from 'zustand/shallow';
import { toast } from './components/Toast';

import { InputNode }          from './nodes/inputNode';
import { LLMNode }            from './nodes/llmNode';
import { OutputNode }         from './nodes/outputNode';
import { TextNode }           from './nodes/textNode';
import { PromptTemplateNode } from './nodes/promptTemplateNode';
import { FilterNode }         from './nodes/filterNode';
import { MergeNode }          from './nodes/mergeNode';
import { RouterNode }         from './nodes/routerNode';
import { NoteNode }           from './nodes/noteNode';

import 'reactflow/dist/style.css';

const gridSize   = 20;
const proOptions = { hideAttribution: true };

const nodeTypes = {
  customInput:    InputNode,
  llm:            LLMNode,
  customOutput:   OutputNode,
  text:           TextNode,
  promptTemplate: PromptTemplateNode,
  filter:         FilterNode,
  merge:          MergeNode,
  router:         RouterNode,
  note:           NoteNode,
};

const getInitNodeData = (nodeID, type) => ({
  id: nodeID, nodeType: type,
  ...({
    customInput:    { inputName:  nodeID.replace('customInput-',  'input_'),  inputType:  'Text' },
    customOutput:   { outputName: nodeID.replace('customOutput-', 'output_'), outputType: 'Text' },
    text:           { text: '{{input}}' },
    promptTemplate: { role:'assistant', template:'You are a helpful assistant.\nContext: {{context}}\n\nUser: {{query}}' },
    filter:         { mode:'contains', keyword:'', caseSensitive:false },
    merge:          { strategy:'concat', separator:'\n\n' },
    router:         { condition:'', trueLabel:'Yes', falseLabel:'No' },
    note:           { note:'Add your notes here...' },
  }[type] || {}),
});

const selector = (s) => ({
  nodes:          s.nodes,
  edges:          s.edges,
  getNodeID:      s.getNodeID,
  addNode:        s.addNode,
  onNodesChange:  s.onNodesChange,
  onEdgesChange:  s.onEdgesChange,
  onConnect:      s.onConnect,
  selectAll:      s.selectAll,
  savePipeline:   s.savePipeline,
});

const NODE_COLORS = {
  customInput:'#6366f1', llm:'#f59e0b', customOutput:'#10b981',
  text:'#8b5cf6', promptTemplate:'#06b6d4', filter:'#ef4444',
  merge:'#ec4899', router:'#f97316', note:'#64748b',
};

const FlowCanvas = () => {
  const reactFlowWrapper = useRef(null);
  const [rfInstance, setRfInstance] = useState(null);
  const { deleteElements, getZoom } = useReactFlow();

  const {
    nodes, edges,
    getNodeID, addNode,
    onNodesChange, onEdgesChange, onConnect,
    selectAll, savePipeline,
  } = useStore(selector, shallow);

  // ── Drop handler ─────────────────────────────────────────────────
  const onDrop = useCallback((e) => {
    e.preventDefault();
    const bounds  = reactFlowWrapper.current.getBoundingClientRect();
    const payload = e.dataTransfer?.getData('application/reactflow');
    if (!payload) return;
    const { nodeType: type } = JSON.parse(payload);
    if (!type) return;
    const position = rfInstance.project({ x: e.clientX - bounds.left, y: e.clientY - bounds.top });
    const nodeID   = getNodeID(type);
    addNode({ id: nodeID, type, position, data: getInitNodeData(nodeID, type) });
  }, [rfInstance, getNodeID, addNode]);

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  // ── Keyboard shortcuts ───────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      const inInput = ['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName);
      const ctrl    = e.ctrlKey || e.metaKey;

      // Ctrl+A → select all nodes and edges
      if (ctrl && e.key === 'a') {
        // Only fire if not inside a text input
        if (!inInput) {
          e.preventDefault();
          selectAll();
          toast.info(`Selected all ${nodes.length} nodes and ${edges.length} edges`);
        }
        return;
      }

      // Ctrl+S → save
      if (ctrl && e.key === 's') {
        e.preventDefault();
        savePipeline();
        toast.success('Pipeline saved');
        return;
      }

      // Ctrl+D → duplicate selected nodes
      if (ctrl && e.key === 'd') {
        e.preventDefault();
        const selected = nodes.filter(n => n.selected);
        if (!selected.length) { toast.warn('Select a node first (click it)'); return; }
        selected.forEach(n => {
          const nodeID = getNodeID(n.type);
          addNode({
            ...n, id: nodeID, selected: false,
            position: { x: n.position.x + 30, y: n.position.y + 30 },
            data: { ...n.data, id: nodeID },
          });
        });
        toast.info(`Duplicated ${selected.length} node${selected.length > 1 ? 's' : ''}`);
        return;
      }

      // Del / Backspace → delete selected (not when typing)
      if (!inInput && (e.key === 'Delete' || e.key === 'Backspace')) {
        const selNodes = nodes.filter(n => n.selected);
        const selEdges = edges.filter(ed => ed.selected);
        if (!selNodes.length && !selEdges.length) return;
        deleteElements({ nodes: selNodes, edges: selEdges });
        toast.info(
          `Deleted ${selNodes.length} node${selNodes.length !== 1 ? 's' : ''}, ` +
          `${selEdges.length} edge${selEdges.length !== 1 ? 's' : ''}`
        );
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [nodes, edges, deleteElements, selectAll, savePipeline, getNodeID, addNode]);

  const isEmpty = nodes.length === 0;

  return (
    <div ref={reactFlowWrapper} className="vs-canvas" style={{ outline: 'none' }}>
      {isEmpty && (
        <div className="vs-canvas-hint">
          <div className="vs-canvas-hint__icon">⬡</div>
          <div className="vs-canvas-hint__text">
            Drag nodes from the sidebar to build your pipeline<br/>
            <span className="vs-canvas-hint__key">Del</span> delete &nbsp;·&nbsp;
            <span className="vs-canvas-hint__key">Ctrl+A</span> select all &nbsp;·&nbsp;
            <span className="vs-canvas-hint__key">Ctrl+S</span> save &nbsp;·&nbsp;
            <span className="vs-canvas-hint__key">Ctrl+D</span> duplicate
          </div>
        </div>
      )}

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onInit={setRfInstance}
        nodeTypes={nodeTypes}
        proOptions={proOptions}
        snapGrid={[gridSize, gridSize]}
        connectionLineType="smoothstep"
        // Let ReactFlow handle Ctrl+Z undo natively
        // Disable its own delete key so our handler controls it
        deleteKeyCode={null}
        // Enable ReactFlow's built-in multi-select drag (Canva-style box select)
        selectionOnDrag={true}
        // Shift+click adds to selection
        multiSelectionKeyCode="Shift"
        // Box selection uses left mouse drag on empty canvas
        selectionMode="partial"
        fitView
      >
        <Background color="#c7d2fe" gap={gridSize} variant="dots" />
        <Controls className="vs-controls" />
        <MiniMap
          nodeColor={n => NODE_COLORS[n.type] || '#94a3b8'}
          style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:8 }}
        />
      </ReactFlow>
    </div>
  );
};

export const PipelineUI = () => (
  <ReactFlowProvider><FlowCanvas /></ReactFlowProvider>
);
