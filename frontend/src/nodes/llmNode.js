// llmNode.js — no editable fields, just handles
import { BaseNode } from './BaseNode';

export const LLMNode = ({ id, data, selected }) => (
  <BaseNode id={id} selected={selected} title="LLM" category="llm"
    handles={{
      inputs:  [{ id:`${id}-system` }, { id:`${id}-prompt` }],
      outputs: [{ id:`${id}-response` }],
    }}
    fields={[]}
  >
    <p style={{ margin:0, fontSize:12, color:'#92400e', lineHeight:1.5 }}>
      Connect a <strong>System</strong> prompt and a <strong>User Prompt</strong> to this node.
      The model response exits on the right.
    </p>
  </BaseNode>
);
