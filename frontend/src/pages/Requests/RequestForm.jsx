import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AuthContext, API } from '../../context/AuthContext';
import { Calendar, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

const RequestForm = () => {
  // 1. Hook Initializations
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const { search } = useLocation();
  const [equipments, setEquipments] = useState([]);

  // 2. Initialize useForm FIRST (Fixes ReferenceError)
  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm({
    defaultValues: {
      stage: 'New',
      priority: 1,
      created_by_name: user?.name || "Anonymous",
      created_by_id: user?.id || "",
      request_date: new Date().toISOString().split('T')[0],
      duration: 0,
      type: "Corrective",
      scheduled_date: ""
    }
  });

  // 3. Extract URL Search Params (for Calendar integration)
  const queryParams = new URLSearchParams(search);
  const initialDate = queryParams.get('date');
  const initialType = queryParams.get('type');

  // 4. Form Watchers & Permissions
  const isTech = user?.role === 'technician' || user?.role === 'admin';
  const currentStage = watch("stage");
  const watchedEqId = watch("equipment_id");
  const watchedScheduledDate = watch("scheduled_date");

  // --- EFFECTS ---

  // Effect: Load Equipment List & Handle Calendar Redirects
  useEffect(() => {
    API.get('/equipment').then(res => setEquipments(res.data));

    if (!isNew) {
      // Load existing request data
      API.get(`/requests/${id}`).then(res => reset(res.data));
    } else {
      // Handle data passed from Calendar click
      if (initialDate) {
        // datetime-local input needs YYYY-MM-DDTHH:MM format
        setValue("scheduled_date", `${initialDate}T09:00`);
      }
      if (initialType) {
        setValue("type", initialType);
      }
    }
  }, [id, isNew, reset, initialDate, initialType, setValue]);

  // Effect: Flow 1 - Auto-fill Logic when Equipment is Selected
  useEffect(() => {
    if (isNew && watchedEqId) {
      API.get(`/equipment/${watchedEqId}/maintenance_defaults`)
        .then(res => {
          setValue("category", res.data.category);
          setValue("maintenance_team", res.data.maintenance_team);
          setValue("technician_name", res.data.technician_name);
        })
        .catch(err => console.error("Auto-fill failed", err));
    }
  }, [watchedEqId, isNew, setValue]);

  // --- HANDLERS ---

  const onSubmit = async (data) => {
    // FORCE CONVERSION: Convert strings to actual numbers
    const payload = {
        ...data,
        priority: Number(data.priority), // "3" becomes 3
        duration: Number(data.duration)  // "2.5" becomes 2.5
    };

    try {
      if (isNew) {
        const res = await API.post('/requests', payload);
        alert("Created!");
        navigate(`/requests/${res.data.id}`);
      } else {
        await API.put(`/requests/${id}`, payload);
        alert("Updated Successfully!");
      }
    } catch (e) {
      console.error("Save Error:", e.response?.data);
    }
};

  const handleSchedule = async () => {
    if (!watchedScheduledDate) return alert("Please select a date first");
    
    const updateData = {
      stage: "In Progress",
      technician_name: user.name,
      technician_id: user.id,
      scheduled_date: watchedScheduledDate
    };

    setValue("stage", "In Progress");
    setValue("technician_name", user.name);
    
    await API.put(`/requests/${id}`, updateData);
    alert("Scheduled & Accepted!");
  };

  const handleMarkRepaired = async () => {
    setValue("stage", "Repaired");
    await API.put(`/requests/${id}`, { stage: "Repaired" });
    alert("Marked as Repaired");
  };

  const handleScrap = async () => {
    if (window.confirm("CRITICAL: Scrapping will mark the equipment as unusable. Proceed?")) {
      setValue("stage", "Scrap");
      await API.put(`/requests/${id}`, { stage: "Scrap" });
      alert("Equipment Scrapped Successfully.");
      navigate('/kanban'); // Go back to workspace
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto animate-fade-in text-white">
      {/* Breadcrumbs & Status */}
      <div className="flex justify-between items-center mb-6">
        <div className="text-sm text-gray-400">
          <span onClick={() => navigate('/requests')} className="cursor-pointer hover:text-white transition-colors">Maintenance</span>
          <span className="mx-2">/</span>
          <span className="text-white font-bold">{isNew ? "New Request" : watch("subject")}</span>
        </div>
        
        <div className={`px-4 py-1 rounded-full text-sm font-bold border ${
          currentStage === 'New' ? 'bg-blue-900/30 text-blue-300 border-blue-800' :
          currentStage === 'In Progress' ? 'bg-yellow-900/30 text-yellow-300 border-yellow-800' :
          currentStage === 'Scrap' ? 'bg-red-900/30 text-red-300 border-red-800' :
          'bg-green-900/30 text-green-300 border-green-800'
        }`}>
          {currentStage}
        </div>
      </div>

      <div className="bg-[#2a2a2a] rounded-lg shadow-2xl border border-[#444] overflow-hidden">
        
        {/* Action Bar */}
        <div className="p-4 bg-[#333] border-b border-[#444] flex justify-between items-center">
          <div className="flex gap-3">
            <button 
              onClick={handleSubmit(onSubmit)} 
              className="bg-[#714b67] hover:bg-[#5d3b55] text-white px-6 py-1.5 rounded font-medium transition-all"
            >
              {isNew ? 'Create' : 'Save'}
            </button>

            {!isNew && isTech && currentStage === 'New' && (
              <button onClick={handleSchedule} className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-1.5 rounded flex items-center gap-2">
                <Calendar size={16}/> Accept & Schedule
              </button>
            )}

            {!isNew && isTech && currentStage === 'In Progress' && (
              <button onClick={handleMarkRepaired} className="bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 rounded flex items-center gap-2">
                <CheckCircle size={16}/> Mark Repaired
              </button>
            )}

            {!isNew && isTech && currentStage !== 'Scrap' && currentStage !== 'Repaired' && (
              <button onClick={handleScrap} className="bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded flex items-center gap-2">
                <AlertTriangle size={16}/> Scrap
              </button>
            )}
          </div>
          
          <div className="flex text-[10px] text-gray-400 gap-1 uppercase tracking-widest font-bold">
            {["New", "In Progress", "Repaired", "Scrap"].map((s) => (
              <div key={s} className={`px-3 py-1 rounded ${currentStage === s ? 'bg-white text-black' : 'bg-[#444]'}`}>
                {s}
              </div>
            ))}
          </div>
        </div>

        <div className="p-10">
          <input 
            {...register("subject", { required: true })} 
            className={`text-4xl bg-transparent border-b ${errors.subject ? 'border-red-500' : 'border-transparent'} hover:border-[#555] focus:border-[#714b67] outline-none text-white font-bold w-full mb-10 transition-all placeholder-gray-700`} 
            placeholder="Maintenance Subject..." 
          />
          
          <div className="grid grid-cols-2 gap-16 text-sm">
            {/* Left Column: General Info */}
            <div className="space-y-8">
              <div>
                <label className="text-gray-400 font-bold mb-2 block uppercase text-[10px]">Equipment Asset</label>
                <select 
                  {...register("equipment_id", { required: true })} 
                  disabled={!isNew}
                  className="w-full bg-[#1f1f1f] border border-[#444] p-3 rounded focus:ring-1 ring-[#714b67] outline-none"
                >
                  <option value="">Choose Equipment...</option>
                  {equipments.map(e => <option key={e.id} value={e.id}>{e.name} ({e.serial_number})</option>)}
                </select>
              </div>

              <div>
                <label className="text-gray-400 font-bold mb-3 block uppercase text-[10px]">Request Type</label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" value="Corrective" {...register("type")} className="accent-[#714b67]"/> Corrective (Breakdown)
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" value="Preventive" {...register("type")} className="accent-[#714b67]"/> Preventive (Routine)
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-400 font-bold mb-2 block uppercase text-[10px]">Category</label>
                  <input {...register("category")} className="w-full bg-[#1f1f1f] border border-[#444] p-2 rounded text-gray-400" readOnly />
                </div>
                <div>
                  <label className="text-gray-400 font-bold mb-2 block uppercase text-[10px]">Team</label>
                  <input {...register("maintenance_team")} className="w-full bg-[#1f1f1f] border border-[#444] p-2 rounded text-gray-400" readOnly />
                </div>
              </div>
            </div>

            {/* Right Column: Execution Info */}
            <div className="bg-black/20 p-6 rounded-xl border border-[#444] space-y-6">
              <h3 className="text-[#714b67] font-bold uppercase text-xs border-b border-[#444] pb-2 flex items-center gap-2">
                <Clock size={14}/> Execution Details
              </h3>
              
              <div>
                <label className="text-gray-500 text-xs mb-1 block">Assigned Technician</label>
                <input {...register("technician_name")} disabled className="w-full bg-transparent border-b border-[#444] py-1 text-white" />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-gray-500 text-xs mb-1 block">Scheduled Date</label>
                  <input 
                    type="datetime-local" 
                    {...register("scheduled_date")} 
                    disabled={!isTech && !isNew}
                    className="w-full bg-[#1f1f1f] border border-[#444] p-2 rounded text-xs" 
                  />
                </div>
                <div>
                  <label className="text-gray-500 text-xs mb-1 block">Duration (Hours)</label>
                  <input 
                    type="number" 
                    step="0.5" 
                    {...register("duration")} 
                    disabled={!isTech}
                    className="w-full bg-[#1f1f1f] border border-[#444] p-2 rounded text-xs" 
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-500 text-xs mb-1 block">Priority Level</label>
                <select {...register("priority")} className="w-full bg-[#1f1f1f] border border-[#444] p-2 rounded text-xs">
                    <option value={1}>Low Priority</option>
                    <option value={2}>Medium Priority</option>
                    <option value={3}>High Priority (Urgent)</option>
                    </select>
              </div>
            </div>
          </div>
          
          <div className="mt-12">
            <label className="text-gray-400 font-bold mb-2 block uppercase text-[10px]">Internal Notes</label>
            <textarea 
              {...register("notes")} 
              className="w-full bg-[#1f1f1f] border border-[#444] p-4 rounded-lg h-32 outline-none focus:ring-1 ring-[#714b67] text-gray-300 transition-all" 
              placeholder="Describe the issue or the work performed..."
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequestForm;