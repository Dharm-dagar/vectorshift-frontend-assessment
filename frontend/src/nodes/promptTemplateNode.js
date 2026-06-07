import { useStore } from '../store';
import { BaseNode } from './BaseNode';

export const PromptTemplateNode = ({ id, data, selected }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);

  const template = data?.template ?? 'You are a helpful assistant.\nContext: {{context}}\n\nUser: {{query}}';
  const role     = data?.role     ?? 'assistant';

  return (
    <BaseNode id={id} selected={selected} title="Prompt Template" category="transform" minWidth={260}
      handles={{ inputs:[{id:`${id}-context`},{id:`${id}-query`}], outputs:[{id:`${id}-prompt`}] }}
      fields={[
        { key:'role', type:'select', label:'System Role', value:role,
          onChange:(v) => updateNodeField(id, 'role', v),
          options:[{value:'assistant',label:'Assistant'},{value:'expert',label:'Domain Expert'},
                   {value:'analyst',label:'Analyst'},{value:'writer',label:'Writer'}] },
        { key:'template', type:'textarea', label:'Template (use {{var}})', value:template,
          onChange:(v) => updateNodeField(id, 'template', v), rows:4 },
      ]}
    />
  );
};
