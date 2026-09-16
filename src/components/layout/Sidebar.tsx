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
  Settings,
  TestTubes,
  CreditCard,
  BriefcaseMedical
} from 'lucide-react';

const navGroups = [
  {
    label: 'Overview',
    items: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['SuperAdmin', 'Administrator', 'Doctor', 'Nurse', 'Receptionist', 'Accountant', 'Pharmacist', 'LabTechnician'] },
      { name: 'AI Assistant', path: '/dashboard/ai-assistant', icon: Bot, roles: ['SuperAdmin', 'Administrator', 'Doctor'] },
    ]
  },
  {
    label: 'Clinical',
    items: [
      { name: 'Patients', path: '/dashboard/patients', icon: Users, roles: ['SuperAdmin', 'Administrator', 'Doctor', 'Nurse', 'Receptionist'] },
      { name: 'Emergency ER', path: '/dashboard/emergency', icon: Activity, roles: ['SuperAdmin', 'Administrator', 'Doctor', 'Nurse', 'Receptionist'] },
      { name: 'Appointments', path: '/dashboard/appointments', icon: CalendarDays, roles: ['SuperAdmin', 'Administrator', 'Doctor', 'Receptionist'] },
      { name: 'Medical Records', path: '/dashboard/medical-records', icon: FileText, roles: ['SuperAdmin', 'Administrator', 'Doctor', 'Nurse'] },
      { name: 'Prescriptions', path: '/dashboard/prescriptions', icon: Pill, roles: ['SuperAdmin', 'Administrator', 'Doctor', 'Pharmacist'] },
      { name: 'Nursing', path: '/dashboard/nursing', icon: FileText, roles: ['SuperAdmin', 'Administrator', 'Nurse'] },
    ]
  },
  {
    label: 'Modules',
    items: [
      { name: 'Pharmacy', path: '/dashboard/pharmacy', icon: BriefcaseMedical, roles: ['SuperAdmin', 'Administrator', 'Pharmacist'] },
      { name: 'Laboratory', path: '/dashboard/laboratory', icon: TestTubes, roles: ['SuperAdmin', 'Administrator', 'Doctor', 'LabTechnician'] },
      { name: 'Radiology', path: '/dashboard/radiology', icon: Activity, roles: ['SuperAdmin', 'Administrator', 'Doctor', 'Radiologist'] },
      { name: 'Billing', path: '/dashboard/billing', icon: CreditCard, roles: ['SuperAdmin', 'Administrator', 'Accountant', 'Receptionist'] },
      { name: 'Insurance', path: '/dashboard/insurance', icon: FileText, roles: ['SuperAdmin', 'Administrator', 'Accountant', 'Receptionist'] },
      { name: 'Expenses', path: '/dashboard/expenses', icon: CreditCard, roles: ['SuperAdmin', 'Administrator', 'Accountant'] },
      { name: 'Suppliers', path: '/dashboard/suppliers', icon: Building2, roles: ['SuperAdmin', 'Administrator', 'Pharmacist', 'Accountant'] },
    ]
  },
  {
    label: 'Administration',
    items: [
      { name: 'Doctors', path: '/dashboard/doctors', icon: UserRound, roles: ['SuperAdmin', 'Administrator', 'Receptionist'] },
      { name: 'Departments', path: '/dashboard/departments', icon: Building2, roles: ['SuperAdmin', 'Administrator'] },
      { name: 'Users & Staff', path: '/dashboard/users', icon: Users, roles: ['SuperAdmin', 'Administrator', 'HR'] },
      { name: 'Reports', path: '/dashboard/reports', icon: BarChart3, roles: ['SuperAdmin', 'Administrator', 'Accountant'] },
      { name: 'Analytics', path: '/dashboard/analytics', icon: Activity, roles: ['SuperAdmin', 'Administrator'] },
      { name: 'Audit Logs', path: '/dashboard/audit-logs', icon: FileText, roles: ['SuperAdmin', 'Administrator'] },
      { name: 'Settings', path: '/dashboard/settings', icon: Settings, roles: ['SuperAdmin', 'Administrator'] },
    ]
  }
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth();
  
  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 h-full flex flex-col shrink-0 text-slate-300">
      <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-950">
        <Activity className="w-8 h-8 text-blue-500 mr-2" />
        <span className="text-xl font-bold text-white tracking-tight">CareFlow <span className="text-blue-500">AI</span></span>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {navGroups.map((group) => {
          const groupItems = group.items.filter(item => !user?.role || item.roles.includes(user.role));
          
          if (groupItems.length === 0) return null;
          
          return (
            <div key={group.label}>
              <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                {group.label}
              </h3>
              <div className="space-y-1">
                {groupItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      onClick={onNavigate}
                      end={item.path === '/dashboard'}
                      className={({ isActive }) =>
                        `flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`
                      }
                    >
                      <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
                      {item.name}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
