import React, { useState, useEffect } from 'react';
import { DndContext, closestCorners } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import axios from 'axios';
import KanbanColumn from '../components/KanbanColumn'; // We'll create this next

const STAGES = ["New", "In Progress", "Repaired", "Scrap"];

const MaintenanceKanban = () => {
    const [tasks, setTasks] = useState([]);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        const res = await axios.get('http://localhost:8000/requests');
        setTasks(res.data);
    };

    const handleDragEnd = async (event) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const taskId = active.id;
        const newStage = over.id; 

        try {
            // Use your API wrapper if possible, otherwise axios is fine
            await axios.put(`http://localhost:8000/requests/${taskId}`, { stage: newStage });
            
            // REFRESH: This is critical so that if it was 'Scrapped', 
            // the UI knows to update any related Equipment badges/counts.
            fetchRequests(); 
        } catch (err) {
            alert("Failed to move task. Please check your connection.");
        }
    };

    return (
        <div className="p-6 bg-[#1a1a1a] min-h-screen">
            <h2 className="text-white text-2xl font-bold mb-6">Maintenance Workspace</h2>
            <DndContext collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
                <div className="flex gap-4 overflow-x-auto pb-4">
                    {STAGES.map(stage => (
                        <KanbanColumn 
                            key={stage} 
                            id={stage} 
                            title={stage} 
                            tasks={tasks.filter(t => t.stage === stage)} 
                        />
                    ))}
                </div>
            </DndContext>
        </div>
    );
};

export default MaintenanceKanban;