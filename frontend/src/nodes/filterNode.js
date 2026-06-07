import { useStore } from '../store';
import { BaseNode } from './BaseNode';

export const FilterNode = ({ id, data, selected }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);

  const keyword = data?.keyword       ?? '';
  const mode    = data?.mode          ?? 'contains';
  const cs      = data?.caseSensitive ?? false;

  return (
    <BaseNode id={id} selected={selected} title="Filter" category="filter"
      handles={{ inputs:[{id:`${id}-in`}], outputs:[{id:`${id}-pass`},{id:`${id}-fail`}] }}
      fields={[
        { key:'mode', type:'select', label:'Filter Mode', value:mode,
          onChange:(v) => updateNodeField(id, 'mode', v),
          options:[{value:'contains',label:'Contains'},{value:'not-contains',label:'Does Not Contain'},
                   {value:'starts-with',label:'Starts With'},{value:'ends-with',label:'Ends With'},
                   {value:'regex',label:'Regex Match'}] },
        { key:'keyword', type:'text', label:'Pattern', value:keyword,
          onChange:(v) => updateNodeField(id, 'keyword', v), placeholder:'Enter pattern...' },
        { key:'cs', type:'toggle', label:'Case Sensitive', value:cs,
          onChange:(v) => updateNodeField(id, 'caseSensitive', v) },
      ]}
    />
  );
};
