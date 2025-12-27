import React from 'react';

const SmartButton = ({ icon: Icon, label, value, onClick, isOverdue = false }) => (
  <button 
    type="button" 
    onClick={onClick} 
    className={`flex items-center bg-[#2a2a2a] border ${isOverdue ? 'border-red-600' : 'border-[#444]'} rounded shadow-sm hover:bg-[#333] transition-colors min-w-[140px] overflow-hidden group`}
  >
    {/* Left Icon Section - Matches Odoo "Stat Button" style */}
    <div className={`p-3 flex items-center justify-center ${isOverdue ? 'text-red-500 bg-red-900/20' : 'text-odoo-secondary bg-[#1f1f1f]'} border-r border-[#444]`}>
      <Icon size={20} />
    </div>

    {/* Right Content Section */}
    <div className="flex flex-col items-start pl-3 py-1 pr-3 w-full relative">
      {/* Requirement: Badge/Value Display [cite: 73] */}
      <span className={`text-xl font-bold leading-none ${isOverdue ? 'text-red-500' : 'text-white'}`}>
        {value || 0}
      </span>
      
      {/* Requirement: Label [cite: 71] */}
      <span className="text-[10px] uppercase text-gray-400 font-bold tracking-wider">
        {label}
      </span>

      {/* Requirement: Visual indicator for Overdue (Red Strip)  */}
      {isOverdue && (
        <div className="absolute top-0 right-0 w-1 h-full bg-red-600" />
      )}
    </div>
  </button>
);

export default SmartButton;