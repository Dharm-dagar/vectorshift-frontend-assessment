import { useStore } from '../store';
import { BaseNode } from './BaseNode';

export const NoteNode = ({ id, data, selected }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);

  const note = data?.note ?? 'Add your notes here...';

  return (
    <BaseNode id={id} selected={selected} title="Note" category="custom" minWidth={200}
      handles={{ inputs:[], outputs:[] }}
      fields={[
        { key:'note', type:'textarea', label:'', value:note,
          onChange:(v) => updateNodeField(id, 'note', v), rows:4, placeholder:'Write a note...' },
      ]}
    />
  );
};
