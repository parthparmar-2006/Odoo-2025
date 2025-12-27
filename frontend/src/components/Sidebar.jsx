import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
// Added 'Layout' for Kanban and 'Settings' for general management
import { LayoutDashboard, Wrench, Search, Calendar as CalIcon, LogOut, Layout } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';


const Sidebar = () => {
  const { logout, user } = useContext(AuthContext);
  const location = useLocation();

  const menus = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Workspace', icon: Layout, path: '/kanban' }, // New: Link to your Kanban board
    { name: 'Maintenance', icon: Wrench, path: '/requests' }, // List View
    { name: 'Equipment', icon: Search, path: '/equipment' },
    { name: 'Calendar', icon: CalIcon, path: '/calendar' },
  ];

  return (
    <div className="w-64 bg-[#111] border-r border-odoo-border flex flex-col flex-none h-screen">
      <div className="p-6 text-2xl font-bold text-white flex items-center gap-2">
        <div className="w-8 h-8 bg-odoo-primary rounded flex items-center justify-center shadow-lg shadow-purple-900/20">G</div>
        GearGuard
      </div>
      
      <div className="flex-1 px-2 space-y-1 mt-4">
        {menus.map(m => (
          <Link 
            key={m.name} 
            to={m.path} 
            className={`flex items-center gap-3 px-4 py-3 rounded transition-all duration-200 ${
              location.pathname === m.path 
              ? 'bg-odoo-primary text-white shadow-md' 
              : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <m.icon size={18} /> 
            <span className="font-medium">{m.name}</span>
          </Link>
        ))}
      </div>

      {/* User Profile Section */}
      <div className="p-4 border-t border-odoo-border bg-[#0a0a0a]">
         <div className="flex items-center gap-3 mb-4">
            <div className="bg-odoo-secondary w-9 h-9 rounded-full flex items-center justify-center font-bold text-white border-2 border-[#333]">
                {user?.name?.[0].toUpperCase()}
            </div>
            <div className="text-xs">
                <div className="text-white font-bold">{user?.name}</div>
                <div className="text-gray-500 capitalize tracking-tighter">{user?.role}</div>
            </div>
         </div>
         <button onClick={logout} className="flex items-center gap-2 text-xs text-red-400 hover:text-red-300 w-full p-2 hover:bg-red-900/10 rounded transition-colors">
           <LogOut size={14}/> Log Out
         </button>
      </div>
    </div>
  );
};

export default Sidebar;