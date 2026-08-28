import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  UserRound, 
  CalendarDays, 
  Building2, 
  FileText, 
  Pill, 
  BarChart3, 
  Activity,
  Bot,
  Settings
} from 'lucide-react';

const getNavItems = (role?: string) => [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['Administrator', 'Doctor', 'Nurse', 'Receptionist', 'Accountant'] },
  { name: 'Patients', path: '/patients', icon: Users, roles: ['Administrator', 'Doctor', 'Nurse', 'Receptionist'] },
  { name: 'Doctors', path: '/doctors', icon: UserRound, roles: ['Administrator', 'Receptionist'] },
  { name: 'Appointments', path: '/appointments', icon: CalendarDays, roles: ['Administrator', 'Doctor', 'Receptionist'] },
  { name: 'Departments', path: '/departments', icon: Building2, roles: ['Administrator'] },
  { name: 'Medical Records', path: '/medical-records', icon: FileText, roles: ['Administrator', 'Doctor', 'Nurse'] },
  { name: 'Prescriptions', path: '/prescriptions', icon: Pill, roles: ['Administrator', 'Doctor'] },
  { name: 'Reports', path: '/reports', icon: BarChart3, roles: ['Administrator', 'Accountant'] },
  { name: 'Analytics', path: '/analytics', icon: Activity, roles: ['Administrator'] },
  { name: 'AI Assistant', path: '/ai-assistant', icon: Bot, roles: ['Administrator', 'Doctor'] },
  { name: 'Settings', path: '/settings', icon: Settings, roles: ['Administrator'] },
].filter(item => !role || item.roles.includes(role));


export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth();
  const navItems = getNavItems(user?.role);
  return (
    <aside className="w-64 bg-white border-r border-gray-200 h-full flex flex-col shrink-0">
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <Activity className="w-8 h-8 text-blue-600 mr-2" />
        <span className="text-xl font-bold text-gray-900">CareFlow AI</span>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
              {item.name}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}


