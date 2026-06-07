import { useStore } from '../store';
import { BaseNode } from './BaseNode';

export const MergeNode = ({ id, data, selected }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);

  const sep      = data?.separator ?? '\n\n';
  const strategy = data?.strategy  ?? 'concat';

  return (
    <BaseNode id={id} selected={selected} title="Merge" category="merge"
      handles={{ inputs:[{id:`${id}-a`},{id:`${id}-b`},{id:`${id}-c`}], outputs:[{id:`${id}-out`}] }}
      fields={[
        { key:'strategy', type:'select', label:'Merge Strategy', value:strategy,
          onChange:(v) => updateNodeField(id, 'strategy', v),
          options:[{value:'concat',label:'Concatenate'},{value:'zip',label:'Interleave'},
                   {value:'json-array',label:'JSON Array'}] },
        { key:'sep', type:'text', label:'Separator', value:sep,
          onChange:(v) => updateNodeField(id, 'separator', v), placeholder:'\\n\\n' },
      ]}
    />
  );
};
