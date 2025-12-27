import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import KanbanCard from './KanbanCard';

const KanbanColumn = ({ id, title, tasks }) => {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div ref={setNodeRef} className="flex-shrink-0 w-80 bg-[#f0f2f5] rounded-lg p-3 min-h-[500px] flex flex-col border border-gray-300">
      <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-300">
        <h3 className="font-bold text-gray-700 uppercase tracking-wider text-xs">{title}</h3>
        <span className="bg-gray-300 text-gray-700 px-2 py-0.5 rounded-full text-[10px] font-bold">
          {tasks.length}
        </span>
      </div>

      <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex-grow">
          {tasks.map(task => (
            <KanbanCard key={task.id} task={task} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
};

export default KanbanColumn;