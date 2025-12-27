import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const MaintenanceCalendar = () => {
  const [events, setEvents] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPreventiveRequests();
  }, []);

  const fetchPreventiveRequests = async () => {
    try {
      const response = await axios.get('http://localhost:8000/requests');
      // Requirement: Only display Preventive maintenance 
      const preventive = response.data
        .filter(req => req.type === "Preventive")
        .map(req => ({
          id: req.id,
          title: req.subject,
          start: req.scheduled_date, // Field added in backend modification
          extendedProps: { equipment: req.equipment_name }
        }));
      setEvents(preventive);
    } catch (err) {
      console.error("Error fetching calendar data", err);
    }
  };

  // Requirement: Allow clicking a date to schedule a new request 
  const handleDateClick = (arg) => {
    navigate(`/requests/new?date=${arg.dateStr}&type=Preventive`);
  };

  return (
    <div className="p-6 bg-[#1a1a1a] text-white min-h-screen">
      <h2 className="text-2xl font-bold mb-4">Maintenance Calendar</h2>
      <div className="bg-[#2a2a2a] p-4 rounded-lg shadow-lg border border-[#444]">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          events={events}
          dateClick={handleDateClick}
          eventClick={(info) => navigate(`/requests/${info.event.id}`)}
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,dayGridWeek'
          }}
          height="80vh"
        />
      </div>
    </div>
  );
};

export default MaintenanceCalendar;