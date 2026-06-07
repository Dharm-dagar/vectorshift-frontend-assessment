// outputNode.js — state lives in Zustand store via updateNodeField
import { useStore } from '../store';
import { BaseNode } from './BaseNode';

export const OutputNode = ({ id, data, selected }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);

  const name       = data?.outputName ?? id.replace('customOutput-', 'output_');
  const outputType = data?.outputType ?? 'Text';

  return (
    <BaseNode id={id} selected={selected} title="Output" category="output"
      handles={{ inputs:[{ id:`${id}-value` }], outputs:[] }}
      fields={[
        { key:'name', type:'text', label:'Variable Name', value:name,
          onChange:(v) => updateNodeField(id, 'outputName', v), placeholder:'output_1' },
        { key:'type', type:'select', label:'Output Type', value:outputType,
          onChange:(v) => updateNodeField(id, 'outputType', v),
          options:[{value:'Text',label:'Text'},{value:'Image',label:'Image'}] },
      ]}
    />
  );
};
