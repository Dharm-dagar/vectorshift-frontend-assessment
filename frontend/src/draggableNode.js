const CATEGORY_COLORS = {
  input:'#6366f1', output:'#10b981', llm:'#f59e0b', text:'#8b5cf6',
  transform:'#06b6d4', filter:'#ef4444', merge:'#ec4899', route:'#f97316', custom:'#64748b',
};

export const DraggableNode = ({ type, label, category = 'custom', tooltip = '' }) => {
  const color = CATEGORY_COLORS[category] || CATEGORY_COLORS.custom;

  const onDragStart = (event, nodeType) => {
    event.target.style.cursor = 'grabbing';
    event.dataTransfer.setData('application/reactflow', JSON.stringify({ nodeType }));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      className="vs-draggable-node"
      onDragStart={(e) => onDragStart(e, type)}
      onDragEnd={(e)   => (e.target.style.cursor = 'grab')}
      draggable
      data-tooltip={tooltip}
      style={{ '--node-color': color }}
    >
      <div className="vs-draggable-node__dot" />
      <span>{label}</span>
    </div>
  );
};
