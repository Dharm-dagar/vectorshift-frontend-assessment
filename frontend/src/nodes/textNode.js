// textNode.js — uses BaseNode shell; dynamic resize + {{ variable }} → labelled handles
import { useEffect, useRef, useState } from 'react';
import { BaseNode, CATEGORY_COLORS } from './BaseNode';
import { useStore } from '../store';

const COLORS = CATEGORY_COLORS.text;

const extractVariables = (text) => {
  const regex = /\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g;
  const vars = []; let m;
  while ((m = regex.exec(text)) !== null)
    if (!vars.includes(m[1])) vars.push(m[1]);
  return vars;
};

export const TextNode = ({ id, data, selected }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const text      = data?.text ?? '{{input}}';
  const variables = extractVariables(text);

  const [autoWidth, setAutoWidth] = useState(220);
  const textareaRef = useRef(null);

  // Auto-resize height and width as user types
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${ta.scrollHeight}px`;
    const maxLen = Math.max(...text.split('\n').map(l => l.length), 10);
    setAutoWidth(Math.min(Math.max(maxLen * 8 + 48, 220), 500));
  }, [text]);

  // Build labelled dynamic input handles from {{ variable }} tokens
  const dynamicHandles = {
    inputs:  variables.map(v => ({ id:`${id}-${v}`, label: v })),
    outputs: [{ id:`${id}-output`, label:'out' }],
  };

  const inputBase = {
    width:'100%', boxSizing:'border-box', padding:'6px 10px', fontSize:12,
    border:`1.5px solid ${COLORS.border}55`, borderRadius:7, background:'#fff',
    color:'#1e293b', outline:'none', resize:'none', lineHeight:1.6,
    fontFamily:'inherit', overflow:'hidden', transition:'border 0.15s, box-shadow 0.15s',
  };

  return (
    <BaseNode
      id={id}
      selected={selected}
      title="Text"
      category="text"
      minWidth={autoWidth}
      dynamicHandles={dynamicHandles}
      fields={[]}
    >
      <span style={{fontSize:11, fontWeight:600, color:'#64748b',
        letterSpacing:'0.04em', marginBottom:3, display:'block'}}>
        Text Content
      </span>
      <textarea
        ref={textareaRef}
        value={text}
        onChange={e => updateNodeField(id, 'text', e.target.value)}
        placeholder="Type text or use {{ variableName }}"
        style={inputBase}
        onFocus={e => { e.target.style.border=`1.5px solid ${COLORS.border}`; e.target.style.boxShadow=`0 0 0 3px ${COLORS.glow}`; }}
        onBlur={e  => { e.target.style.border=`1.5px solid ${COLORS.border}55`; e.target.style.boxShadow='none'; }}
      />
      {variables.length > 0 && (
        <div style={{display:'flex', flexWrap:'wrap', gap:4, marginTop:6}}>
          {variables.map(v => (
            <span key={v} style={{ fontSize:10, fontWeight:600, background:COLORS.badge,
              color:COLORS.text, border:`1px solid ${COLORS.border}55`,
              borderRadius:5, padding:'2px 7px' }}>{'{{ '}{v}{' }}'}</span>
          ))}
        </div>
      )}
    </BaseNode>
  );
};
