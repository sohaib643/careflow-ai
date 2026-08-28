import { Bell, Search, UserCircle, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function TopNavigation() {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6">
      <div className="flex-1 max-w-xs sm:max-w-md lg:max-w-lg flex items-center">
        <div className="relative w-full">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="Search patients, doctors, or records..."
          />
        </div>
      </div>
      <div className="ml-4 flex items-center space-x-4">
        <button className="p-2 text-gray-400 hover:text-gray-500 relative">
          <span className="absolute top-1.5 right-1.5 block h-2 w-2 rounded-full bg-red-400 ring-2 ring-white" />
          <Bell className="h-6 w-6" />
        </button>
        <div className="flex items-center gap-3">
          <div className="text-sm font-medium text-gray-700 hidden sm:block">
            {user?.firstName} {user?.lastName} ({user?.role})
          </div>
          <button className="flex text-sm border-2 border-transparent rounded-full focus:outline-none focus:border-gray-300 transition">
            <UserCircle className="h-8 w-8 text-gray-600" />
          </button>
          <button onClick={logout} className="p-2 text-gray-400 hover:text-red-500 transition" title="Logout">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
