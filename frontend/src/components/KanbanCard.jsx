import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { User, Clock } from 'lucide-react';

const KanbanCard = ({ task }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task.id });

  // Logic: Is it overdue? (Requirement)
  const isOverdue = task.scheduled_date && new Date(task.scheduled_date) < new Date() && task.stage !== 'Repaired';

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white p-3 mb-2 rounded shadow-sm border-l-4 ${isOverdue ? 'border-red-600' : 'border-purple-600'} cursor-grab active:cursor-grabbing hover:shadow-md transition-all`}
    >
      <div className="flex justify-between items-start">
        <h4 className="font-bold text-gray-800 text-sm leading-tight">{task.subject}</h4>
        {isOverdue && <Clock size={14} className="text-red-600" />}
      </div>
      
      <p className="text-[11px] text-gray-500 mt-1">{task.equipment_name}</p>

      <div className="flex justify-between items-center mt-3">
        {/* Avatar/Technician Requirement */}
        <div className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-full">
          <User size={10} className="text-gray-500" />
          <span className="text-[9px] font-bold text-gray-600 uppercase">
            {task.technician_name || 'Unassigned'}
          </span>
        </div>
        
        {/* Priority stars */}
        <div className="text-yellow-500 text-xs">
          {'★'.repeat(task.priority || 1)}
        </div>
      </div>
    </div>
  );
};

export default KanbanCard;