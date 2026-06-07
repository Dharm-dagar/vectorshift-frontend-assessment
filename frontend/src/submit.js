// submit.js — Part 4: POST to backend, toast results, save/load/export/import/clear
import { useState, useRef } from 'react';
import { useStore } from './store';
import { shallow } from 'zustand/shallow';
import { toast } from './components/Toast';

const selector = (s) => ({
  nodes:          s.nodes,
  edges:          s.edges,
  savePipeline:   s.savePipeline,
  loadPipeline:   s.loadPipeline,
  exportPipeline: s.exportPipeline,
  importPipeline: s.importPipeline,
  clearPipeline:  s.clearPipeline,
});

export const SubmitButton = () => {
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null);
  const fileRef = useRef(null);

  const { nodes, edges, savePipeline, loadPipeline, exportPipeline, importPipeline, clearPipeline } =
    useStore(selector, shallow);

  // ── Submit to backend ────────────────────────────────────────────
  const handleSubmit = async () => {
    if (nodes.length === 0) { toast.warn('Add at least one node first.'); return; }
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch('http://localhost:8000/pipelines/parse', {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ nodes, edges }),
      });
      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const data = await response.json();
      setResult(data);
      if (data.is_dag) {
        toast.success(`Valid DAG — ${data.num_nodes} nodes, ${data.num_edges} edges`);
      } else {
        toast.error(`Cycle detected — not a valid DAG`);
      }
    } catch (err) {
      toast.error(`Backend unreachable — is it running on :8000?`);
    } finally {
      setLoading(false);
    }
  };

  // ── Save / Load helpers ──────────────────────────────────────────
  const handleSave = () => {
    savePipeline();
    toast.success('Pipeline saved to browser storage');
  };

  const handleLoad = () => {
    const ok = loadPipeline();
    ok ? toast.success('Pipeline loaded') : toast.warn('No saved pipeline found');
  };

  const handleClear = () => {
    if (nodes.length === 0) { toast.info('Canvas is already empty'); return; }
    clearPipeline();
    setResult(null);
    toast.info('Canvas cleared');
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const ok = importPipeline(ev.target.result);
      ok ? toast.success('Pipeline imported') : toast.error('Invalid pipeline JSON');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const dagColor = result
    ? (result.is_dag ? '#10b981' : '#ef4444')
    : '#94a3b8';

  return (
    <div className="vs-submit-bar" style={{ flexWrap:'wrap', gap:8 }}>

      {/* ── Live pipeline stats ── */}
      <div className="vs-pipeline-stats">
        <div className="vs-stat">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>
          </svg>
          <span>Nodes</span>
          <span className="vs-stat__value">{nodes.length}</span>
        </div>
        <div className="vs-stat">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14M15 8l4 4-4 4"/>
          </svg>
          <span>Edges</span>
          <span className="vs-stat__value">{edges.length}</span>
        </div>
        {result && (
          <div className="vs-stat">
            <span style={{ fontSize:13 }}>{result.is_dag ? '✅' : '❌'}</span>
            <span style={{ color: dagColor, fontWeight:700, fontSize:12 }}>
              {result.is_dag ? 'Valid DAG' : 'Has Cycle'}
            </span>
          </div>
        )}
      </div>

      {/* ── Save/Load/Export/Import/Clear ── */}
      <div style={{ display:'flex', gap:6, alignItems:'center' }}>
        {[
          { label:'Save',   icon:'💾', fn: handleSave,                    title:'Save to browser storage (Ctrl+S)' },
          { label:'Load',   icon:'📂', fn: handleLoad,                    title:'Load from browser storage' },
          { label:'Export', icon:'⬇', fn: exportPipeline,                title:'Download pipeline.json' },
          { label:'Import', icon:'⬆', fn: ()=>fileRef.current?.click(),  title:'Upload pipeline.json' },
          { label:'Clear',  icon:'🗑', fn: handleClear,                   title:'Clear canvas' },
        ].map(({ label, icon, fn, title }) => (
          <button key={label} onClick={fn} title={title}
            style={{ display:'inline-flex', alignItems:'center', gap:4,
              padding:'6px 10px', fontSize:11.5, fontWeight:600,
              background:'#f8fafc', border:'1.5px solid #e2e8f0', borderRadius:7,
              cursor:'pointer', color:'#475569', fontFamily:'inherit',
              transition:'background 0.15s, border 0.15s',
            }}
            onMouseEnter={e=>{ e.currentTarget.style.background='#eef2ff'; e.currentTarget.style.borderColor='#6366f1'; e.currentTarget.style.color='#4f46e5'; }}
            onMouseLeave={e=>{ e.currentTarget.style.background='#f8fafc'; e.currentTarget.style.borderColor='#e2e8f0'; e.currentTarget.style.color='#475569'; }}
          >
            <span>{icon}</span>{label}
          </button>
        ))}
        <input ref={fileRef} type="file" accept=".json" onChange={handleImport}
          style={{ display:'none' }} />
      </div>

      {/* ── Submit ── */}
      <button
        className={`vs-submit-btn${loading?' vs-submit-btn--loading':''}`}
        onClick={handleSubmit}
        disabled={loading}
        title="Analyse pipeline (Ctrl+Enter)"
      >
        {loading ? (
          <><span className="vs-spinner"/>Analysing…</>
        ) : (
          <>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
            Submit Pipeline
          </>
        )}
      </button>
    </div>
  );
};
