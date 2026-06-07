import { DraggableNode } from './draggableNode';

const TOOLTIPS = {
  customInput:    'Accepts text or file input into the pipeline',
  llm:            'Sends prompts to an LLM and returns a response',
  customOutput:   'Outputs the final result of the pipeline',
  text:           'Static text with optional {{ variable }} slots',
  promptTemplate: 'Builds a prompt from a role + template',
  filter:         'Routes text through pass/fail based on a pattern',
  merge:          'Combines up to 3 inputs into one output',
  router:         'Routes to true/false branch by a JS condition',
  note:           'Sticky annotation note — no handles',
};

const SHORTCUTS = [
  ['Del',      'Delete selected'],
  ['Ctrl+S',   'Save pipeline'],
  ['Ctrl+D',   'Duplicate node'],
  ['Ctrl+Z',   'Undo'],
  ['Ctrl+A',   'Select all'],
  ['Scroll',   'Zoom in/out'],
];

export const PipelineToolbar = () => (
  <div className="vs-toolbar">
    <div className="vs-toolbar__brand">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
          stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      <span>VectorShift</span>
    </div>

    <div className="vs-toolbar__label">Nodes</div>

    <div className="vs-toolbar__section-label">Core</div>
    <div className="vs-toolbar__nodes">
      <DraggableNode type="customInput"  label="Input"  category="input"  tooltip={TOOLTIPS.customInput}  />
      <DraggableNode type="llm"          label="LLM"    category="llm"    tooltip={TOOLTIPS.llm}          />
      <DraggableNode type="customOutput" label="Output" category="output" tooltip={TOOLTIPS.customOutput} />
      <DraggableNode type="text"         label="Text"   category="text"   tooltip={TOOLTIPS.text}         />
    </div>

    <div className="vs-toolbar__section-label">Extended</div>
    <div className="vs-toolbar__nodes">
      <DraggableNode type="promptTemplate" label="Prompt Template" category="transform" tooltip={TOOLTIPS.promptTemplate} />
      <DraggableNode type="filter"         label="Filter"          category="filter"    tooltip={TOOLTIPS.filter}         />
      <DraggableNode type="merge"          label="Merge"           category="merge"     tooltip={TOOLTIPS.merge}          />
      <DraggableNode type="router"         label="Router"          category="route"     tooltip={TOOLTIPS.router}         />
      <DraggableNode type="note"           label="Note"            category="custom"    tooltip={TOOLTIPS.note}           />
    </div>

    <div style={{ flex:1 }} />

    <div style={{ padding:'12px 14px', borderTop:'1px solid #1e293b' }}>
      <div style={{ fontSize:10, color:'#334155', fontWeight:600,
        textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:6 }}>Shortcuts</div>
      {SHORTCUTS.map(([key, desc]) => (
        <div key={key} style={{ display:'flex', justifyContent:'space-between',
          alignItems:'center', marginBottom:4 }}>
          <span style={{ fontSize:10, color:'#475569' }}>{desc}</span>
          <kbd style={{ background:'#1e293b', border:'1px solid #334155', borderRadius:3,
            padding:'1px 5px', fontSize:9, fontFamily:'monospace', color:'#94a3b8' }}>{key}</kbd>
        </div>
      ))}
    </div>
  </div>
);
