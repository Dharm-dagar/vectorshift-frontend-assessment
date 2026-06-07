import { useStore } from '../store';
import { BaseNode } from './BaseNode';

export const RouterNode = ({ id, data, selected }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);

  const condition  = data?.condition  ?? '';
  const trueLabel  = data?.trueLabel  ?? 'Yes';
  const falseLabel = data?.falseLabel ?? 'No';

  return (
    <BaseNode id={id} selected={selected} title="Router" category="route"
      handles={{ inputs:[{id:`${id}-in`}], outputs:[{id:`${id}-true`},{id:`${id}-false`}] }}
      fields={[
        { key:'condition', type:'text', label:'Condition (JS expression)', value:condition,
          onChange:(v) => updateNodeField(id, 'condition', v), placeholder:'input.length > 100' },
        { key:'trueLabel',  type:'text', label:'True Branch Label',  value:trueLabel,
          onChange:(v) => updateNodeField(id, 'trueLabel', v) },
        { key:'falseLabel', type:'text', label:'False Branch Label', value:falseLabel,
          onChange:(v) => updateNodeField(id, 'falseLabel', v) },
      ]}
    />
  );
};
