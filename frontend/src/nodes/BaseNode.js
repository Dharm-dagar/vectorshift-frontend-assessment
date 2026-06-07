// BaseNode.js — single shell for ALL nodes
// Fixes: resize now uses ReactFlow zoom-aware scaling
// Supports: hover glow, selected ring, labelled handles, corner resize, delete button

import { useState, useRef, useCallback } from 'react';
import { Handle, Position, useReactFlow } from 'reactflow';

export const CATEGORY_COLORS = {
  input:     { border:'#6366f1', bg:'#eef2ff', accent:'#6366f1', badge:'#e0e7ff', text:'#3730a3', glow:'#6366f133' },
  output:    { border:'#10b981', bg:'#ecfdf5', accent:'#10b981', badge:'#d1fae5', text:'#065f46', glow:'#10b98133' },
  llm:       { border:'#f59e0b', bg:'#fffbeb', accent:'#f59e0b', badge:'#fef3c7', text:'#78350f', glow:'#f59e0b33' },
  text:      { border:'#8b5cf6', bg:'#f5f3ff', accent:'#8b5cf6', badge:'#ede9fe', text:'#4c1d95', glow:'#8b5cf633' },
  transform: { border:'#06b6d4', bg:'#ecfeff', accent:'#06b6d4', badge:'#cffafe', text:'#164e63', glow:'#06b6d433' },
  filter:    { border:'#ef4444', bg:'#fef2f2', accent:'#ef4444', badge:'#fee2e2', text:'#7f1d1d', glow:'#ef444433' },
  merge:     { border:'#ec4899', bg:'#fdf2f8', accent:'#ec4899', badge:'#fce7f3', text:'#831843', glow:'#ec489933' },
  route:     { border:'#f97316', bg:'#fff7ed', accent:'#f97316', badge:'#ffedd5', text:'#7c2d12', glow:'#f9731633' },
  custom:    { border:'#64748b', bg:'#f8fafc', accent:'#64748b', badge:'#e2e8f0', text:'#1e293b', glow:'#64748b22' },
};

export const BaseNode = ({
  id,
  selected,
  title,
  category      = 'custom',
  fields        = [],
  handles       = { inputs: [], outputs: [] },
  dynamicHandles= { inputs: [], outputs: [] },
  minWidth      = 220,
  children,
  style: extraStyle = {},
}) => {
  const colors = CATEGORY_COLORS[category] || CATEGORY_COLORS.custom;
  const { deleteElements, getZoom } = useReactFlow();

  const [hovered, setHovered] = useState(false);
  const [width,   setWidth]   = useState(minWidth);
  const [height,  setHeight]  = useState(null);
  const nodeRef = useRef(null);
  const isActive = selected || hovered;

  // ── Resize: divide mouse-delta by current zoom so 1px drag = 1px node pixel ──
  const onResizeMouseDown = useCallback((e) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const startW = nodeRef.current ? nodeRef.current.offsetWidth  : width;
    const startH = nodeRef.current ? nodeRef.current.offsetHeight : 100;

    const onMove = (me) => {
      const zoom = getZoom();   // current canvas zoom level
      const dw   = (me.clientX - startX) / zoom;
      const dh   = (me.clientY - startY) / zoom;
      setWidth(Math.max(minWidth, startW + dw));
      setHeight(Math.max(80,     startH + dh));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup',   onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup',   onUp);
  }, [minWidth, width, getZoom]);

  const allInputHandles  = [...(handles.inputs  || []), ...(dynamicHandles.inputs  || [])];
  const allOutputHandles = [...(handles.outputs || []), ...(dynamicHandles.outputs || [])];

  // ── Field renderer ───────────────────────────────────────────────
  const inputBase = {
    width:'100%', boxSizing:'border-box', padding:'6px 10px', fontSize:12,
    border:`1.5px solid ${colors.border}55`, borderRadius:7, background:'#fff',
    color:'#1e293b', outline:'none', transition:'border 0.15s, box-shadow 0.15s',
    fontFamily:'inherit',
  };
  const onFocus = (e) => {
    e.target.style.border     = `1.5px solid ${colors.border}`;
    e.target.style.boxShadow  = `0 0 0 3px ${colors.glow}`;
  };
  const onBlur = (e) => {
    e.target.style.border     = `1.5px solid ${colors.border}55`;
    e.target.style.boxShadow  = 'none';
  };

  const renderField = (field, i) => {
    const { key, type, label, value, onChange, options, placeholder, rows } = field;
    let control;
    if (type === 'textarea') {
      control = (
        <textarea value={value??''} onChange={e=>onChange(e.target.value)}
          placeholder={placeholder||''} rows={rows||3} onFocus={onFocus} onBlur={onBlur}
          style={{...inputBase, resize:'none', lineHeight:1.5}} />
      );
    } else if (type === 'select') {
      control = (
        <select value={value??''} onChange={e=>onChange(e.target.value)}
          onFocus={onFocus} onBlur={onBlur} style={{...inputBase, cursor:'pointer'}}>
          {(options||[]).map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    } else if (type === 'toggle') {
      control = (
        <div style={{display:'flex', alignItems:'center', gap:8}}>
          <div onClick={()=>onChange(!value)} style={{
            width:36, height:20, borderRadius:10, cursor:'pointer',
            background: value ? colors.accent : '#cbd5e1', position:'relative',
            transition:'background 0.2s',
            boxShadow: value ? `0 0 8px ${colors.glow}` : 'none',
          }}>
            <div style={{position:'absolute', top:3, left:value?18:3, width:14, height:14,
              borderRadius:'50%', background:'#fff', transition:'left 0.2s', boxShadow:'0 1px 3px #0003'}}/>
          </div>
          <span style={{fontSize:12, color:'#475569'}}>{value?'On':'Off'}</span>
        </div>
      );
    } else {
      control = (
        <input type={type||'text'} value={value??''} onChange={e=>onChange(e.target.value)}
          placeholder={placeholder||''} onFocus={onFocus} onBlur={onBlur} style={inputBase}/>
      );
    }
    return (
      <div key={key||i}>
        {label && <span style={{fontSize:11, fontWeight:600, color:'#64748b',
          letterSpacing:'0.04em', marginBottom:3, display:'block'}}>{label}</span>}
        {control}
      </div>
    );
  };

  // ── Handle renderer with label ───────────────────────────────────
  const renderHandle = (h, i, type, allHandles) => {
    const topPct = allHandles.length === 1
      ? 50
      : ((i + 1) / (allHandles.length + 1)) * 100;
    const isTarget = type === 'target';
    const position = isTarget ? Position.Left : Position.Right;

    return (
      <div key={h.id||`${type}-${i}`}
        style={{
          position: 'absolute',
          top: `${topPct}%`,
          [isTarget ? 'left' : 'right']: 0,
          transform: 'translateY(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: 3,
          flexDirection: isTarget ? 'row' : 'row-reverse',
          pointerEvents: 'none',
          zIndex: 1,
          padding: isTarget ? '0 0 0 0' : '0 0 0 0',
        }}
      >
        <Handle
          type={type}
          position={position}
          id={h.id || `${type}-${i}`}
          style={{
            position: 'relative',
            top: 'unset', left: 'unset', right: 'unset',
            transform: 'none',
            background: colors.accent,
            border: '2px solid #fff',
            width: 11, height: 11,
            pointerEvents: 'all',
            flexShrink: 0,
            boxShadow: isActive ? `0 0 6px ${colors.accent}` : 'none',
            transition: 'box-shadow 0.2s, transform 0.15s',
          }}
        />
        {h.label && (
          <span style={{
            fontSize: 9, fontWeight: 700, color: colors.accent,
            letterSpacing: '0.05em', textTransform: 'uppercase',
            opacity: 0.75, userSelect: 'none',
            paddingLeft: isTarget ? 4 : 0,
            paddingRight: isTarget ? 0 : 4,
          }}>{h.label}</span>
        )}
      </div>
    );
  };

  return (
    <div
      ref={nodeRef}
      style={{
        width,
        ...(height ? { height, overflow: 'hidden' } : {}),
        background: colors.bg,
        border: `2px solid ${isActive ? colors.border : colors.border + '88'}`,
        borderRadius: 12,
        fontFamily: "'DM Sans','Segoe UI',sans-serif",
        boxShadow: isActive
          ? `0 0 0 3px ${colors.glow}, 0 8px 32px ${colors.glow}, 0 2px 8px #0001`
          : `0 2px 12px #0000000f, 0 1px 3px #00000008`,
        position: 'relative',
        transition: 'box-shadow 0.2s ease, border-color 0.2s ease, transform 0.15s ease',
        transform: hovered && !selected ? 'translateY(-1px)' : 'translateY(0)',
        ...extraStyle,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Handles */}
      {allInputHandles.map((h, i)  => renderHandle(h, i, 'target', allInputHandles))}
      {allOutputHandles.map((h, i) => renderHandle(h, i, 'source', allOutputHandles))}

      {/* Delete button */}
      {isActive && (
        <button
          onClick={e => { e.stopPropagation(); deleteElements({ nodes: [{ id }] }); }}
          title="Delete node (Del)"
          style={{
            position: 'absolute', top: -10, right: -10,
            width: 22, height: 22, borderRadius: '50%',
            background: '#ef4444', border: '2px solid #fff',
            color: '#fff', fontSize: 13, fontWeight: 700,
            cursor: 'pointer', display: 'flex', alignItems: 'center',
            justifyContent: 'center', zIndex: 10, lineHeight: 1,
            boxShadow: '0 2px 8px #ef444455',
            transition: 'transform 0.15s, background 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform='scale(1.2)'; e.currentTarget.style.background='#dc2626'; }}
          onMouseLeave={e => { e.currentTarget.style.transform='scale(1)';   e.currentTarget.style.background='#ef4444'; }}
        >×</button>
      )}

      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '10px 14px 8px',
        borderBottom: `1px solid ${colors.border}33`,
        background: isActive ? `${colors.border}0d` : 'transparent',
        borderRadius: '10px 10px 0 0',
        transition: 'background 0.2s',
      }}>
        <div style={{
          width: 8, height: 8, borderRadius: '50%', background: colors.accent, flexShrink: 0,
          boxShadow: isActive ? `0 0 6px ${colors.accent}` : 'none', transition: 'box-shadow 0.2s',
        }}/>
        <span style={{fontSize:13, fontWeight:700, color:'#1e293b', flex:1}}>{title}</span>
        <span style={{
          fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em',
          background:colors.badge, color:colors.text,
          border:`1px solid ${colors.border}55`, borderRadius:6, padding:'2px 7px',
        }}>{category}</span>
      </div>

      {/* Fields */}
      {fields.length > 0 && (
        <div style={{padding:'10px 14px 12px', display:'flex', flexDirection:'column', gap:8}}>
          {fields.map(renderField)}
        </div>
      )}

      {/* Custom content (e.g. TextNode textarea) */}
      {children && <div style={{padding:'0 14px 12px'}}>{children}</div>}

      {/* Resize corner */}
      <div
        onMouseDown={onResizeMouseDown}
        title="Drag to resize"
        style={{
          position: 'absolute', bottom: 0, right: 0,
          width: 18, height: 18, cursor: 'nwse-resize',
          opacity: isActive ? 1 : 0, transition: 'opacity 0.2s',
          display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end', padding: 3,
        }}
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M1 9L9 1M5 9L9 5M9 9H9" stroke={colors.accent} strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </div>
    </div>
  );
};

export default BaseNode;
