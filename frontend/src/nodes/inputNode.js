// inputNode.js — state lives in Zustand store via updateNodeField
import { useStore } from '../store';
import { BaseNode } from './BaseNode';

export const InputNode = ({ id, data, selected }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);

  const name      = data?.inputName  ?? id.replace('customInput-', 'input_');
  const inputType = data?.inputType  ?? 'Text';

  return (
    <BaseNode id={id} selected={selected} title="Input" category="input"
      handles={{ inputs: [], outputs: [{ id: `${id}-value` }] }}
      fields={[
        { key:'name', type:'text', label:'Variable Name', value:name,
          onChange:(v) => updateNodeField(id, 'inputName', v), placeholder:'input_1' },
        { key:'type', type:'select', label:'Input Type', value:inputType,
          onChange:(v) => updateNodeField(id, 'inputType', v),
          options:[{value:'Text',label:'Text'},{value:'File',label:'File'}] },
      ]}
    />
  );
};
