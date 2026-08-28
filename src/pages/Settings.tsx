import { useState } from 'react';
import { 
  Settings as SettingsIcon, User, Bell, Palette, Shield, Users, 
  Building, Bot, Database, AlertTriangle, CheckCircle, Smartphone, 
  Monitor, Globe, Plus, Edit, Trash2, ShieldAlert,
  Upload, Download
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';

// Types
type SettingsTab = 'General' | 'Profile' | 'Notifications' | 'Appearance' | 'Security' | 'Users' | 'Clinic' | 'AI' | 'Data';

interface UserRole {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: 'Active' | 'Inactive';
  lastActive: string;
}

// Mock Data
const usersData: UserRole[] = [
  { id: 'U1', name: 'Admin User', email: 'admin@careflow.ai', role: 'Administrator', department: 'Management', status: 'Active', lastActive: 'Just now' },
  { id: 'U2', name: 'Dr. Emily Carter', email: 'emily.c@careflow.ai', role: 'Doctor', department: 'Cardiology', status: 'Active', lastActive: '2 hours ago' },
  { id: 'U3', name: 'Sarah Wilson', email: 'sarah.w@careflow.ai', role: 'Nurse', department: 'Pediatrics', status: 'Active', lastActive: 'Yesterday' },
  { id: 'U4', name: 'Michael Brown', email: 'michael.b@careflow.ai', role: 'Receptionist', department: 'Front Desk', status: 'Inactive', lastActive: '1 week ago' },
];

export function Settings() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('General');
  const [hasChanges, setHasChanges] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Modals
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{title: string, msg: string, action: () => void} | null>(null);

  // General State
  const [generalState, setGeneralState] = useState({
    language: 'English', timeZone: 'UTC +05:00', dateFormat: 'MM/DD/YYYY', timeFormat: '12-hour', currency: 'USD'
  });

  // Notifications State
  const [notifState, setNotifState] = useState({
    appointments: true, patients: true, prescriptions: false, reports: true, doctors: true, email: true, sms: false
  });

  // Appearance State
  const [appearanceState, setAppearanceState] = useState({
    theme: 'Light', accent: 'Blue', compactSidebar: false, animations: true
  });

  // Show Toast Helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSave = () => {
    setHasChanges(false);
    showToast('Settings saved successfully');
  };

  const handleDiscard = () => {
    setHasChanges(false);
    showToast('Changes discarded');
  };

  const markChanged = () => setHasChanges(true);

  const requestConfirm = (title: string, msg: string, action: () => void) => {
    setConfirmAction({ title, msg, action });
    setIsConfirmOpen(true);
  };

  const executeConfirm = () => {
    if (confirmAction) {
      confirmAction.action();
    }
    setIsConfirmOpen(false);
  };

  // Generic Toggle Component
  const Toggle = ({ checked, onChange }: { checked: boolean, onChange: (c: boolean) => void }) => (
    <button
      type="button"
      className={`${checked ? 'bg-blue-600' : 'bg-gray-200'} relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors`}
      onClick={() => { onChange(!checked); markChanged(); }}
    >
      <span className={`${checked ? 'translate-x-4' : 'translate-x-0'} inline-block h-4 w-4 transform rounded-full bg-white transition shadow-sm mt-0.5 ml-0.5`} />
    </button>
  );

  const tabs = [
    { id: 'General', label: 'General', icon: SettingsIcon },
    { id: 'Profile', label: 'Profile', icon: User },
    { id: 'Notifications', label: 'Notifications', icon: Bell },
    { id: 'Appearance', label: 'Appearance', icon: Palette },
    { id: 'Security', label: 'Security', icon: Shield },
    { id: 'Users', label: 'Users & Roles', icon: Users },
    { id: 'Clinic', label: 'Clinic Information', icon: Building },
    { id: 'AI', label: 'AI Assistant', icon: Bot },
    { id: 'Data', label: 'Data & Privacy', icon: Database },
  ];

  return (
    <div className="p-4 sm:p-6 max-w-[1600px] mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage application preferences and configurations.</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Left Navigation */}
        <Card className="w-full lg:w-64 shrink-0 h-fit">
          <CardContent className="p-3">
            {/* Mobile Tab Select */}
            <div className="block lg:hidden mb-2">
              <select 
                className="w-full border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                value={activeTab}
                onChange={(e) => setActiveTab(e.target.value as SettingsTab)}
              >
                {tabs.map(tab => (
                  <option key={tab.id} value={tab.id}>{tab.label}</option>
                ))}
              </select>
            </div>

            {/* Desktop Nav */}
            <div className="hidden lg:flex flex-col space-y-1">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as SettingsTab)}
                  className={`flex items-center w-full px-3 py-2 text-sm rounded-lg transition-colors ${
                    activeTab === tab.id 
                      ? 'bg-blue-50 text-blue-700 font-medium' 
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <tab.icon className={`w-4 h-4 mr-3 ${activeTab === tab.id ? 'text-blue-600' : 'text-gray-400'}`} />
                  {tab.label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Right Content Area */}
        <div className="flex-1 pb-24">
          
          {/* General Settings */}
          {activeTab === 'General' && (
            <Card>
              <div className="p-5 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-900">General Settings</h2>
                <p className="text-sm text-gray-500 mt-1">Manage your application's general preferences.</p>
              </div>
              <CardContent className="p-5 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Select label="Language" value={generalState.language} onChange={e => {setGeneralState({...generalState, language: e.target.value}); markChanged();}} options={[
                    {label: 'English', value: 'English'}, {label: 'Spanish', value: 'Spanish'}, {label: 'French', value: 'French'}
                  ]} />
                  <Select label="Time Zone" value={generalState.timeZone} onChange={e => {setGeneralState({...generalState, timeZone: e.target.value}); markChanged();}} options={[
                    {label: 'UTC +05:00 — Pakistan', value: 'UTC +05:00'}, {label: 'UTC +00:00 — London', value: 'UTC +00:00'}, {label: 'UTC -05:00 — EST', value: 'UTC -05:00'}
                  ]} />
                  <Select label="Date Format" value={generalState.dateFormat} onChange={e => {setGeneralState({...generalState, dateFormat: e.target.value}); markChanged();}} options={[
                    {label: 'MM/DD/YYYY', value: 'MM/DD/YYYY'}, {label: 'DD/MM/YYYY', value: 'DD/MM/YYYY'}, {label: 'YYYY-MM-DD', value: 'YYYY-MM-DD'}
                  ]} />
                  <Select label="Time Format" value={generalState.timeFormat} onChange={e => {setGeneralState({...generalState, timeFormat: e.target.value}); markChanged();}} options={[
                    {label: '12-hour', value: '12-hour'}, {label: '24-hour', value: '24-hour'}
                  ]} />
                  <Select label="Currency" value={generalState.currency} onChange={e => {setGeneralState({...generalState, currency: e.target.value}); markChanged();}} options={[
                    {label: 'USD ($)', value: 'USD'}, {label: 'EUR (€)', value: 'EUR'}, {label: 'PKR (Rs)', value: 'PKR'}
                  ]} />
                </div>
                <div className="pt-4 border-t border-gray-100 flex justify-end">
                  <Button variant="primary" onClick={handleSave}>Save Changes</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Profile Settings */}
          {activeTab === 'Profile' && (
            <Card>
              <div className="p-5 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-900">Profile Settings</h2>
                <p className="text-sm text-gray-500 mt-1">Manage your personal account information.</p>
              </div>
              <CardContent className="p-5 space-y-6">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-2xl font-bold border-2 border-white shadow-sm">
                    AU
                  </div>
                  <div>
                    <Button variant="outline" size="sm" onClick={markChanged}><Upload className="w-4 h-4 mr-2" /> Change Photo</Button>
                    <p className="text-xs text-gray-500 mt-2">JPG, GIF or PNG. Max size of 2MB.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-gray-100">
                  <Input label="First Name" defaultValue="Admin" onChange={markChanged} />
                  <Input label="Last Name" defaultValue="User" onChange={markChanged} />
                  <Input label="Email" type="email" defaultValue="admin@careflow.ai" onChange={markChanged} />
                  <Input label="Phone" type="tel" defaultValue="+1 (555) 123-4567" onChange={markChanged} />
                  <Input label="Role" defaultValue="Administrator" disabled />
                  <Input label="Department" defaultValue="Management" disabled />
                </div>
                <div className="pt-4 border-t border-gray-100 flex justify-end">
                  <Button variant="primary" onClick={() => { setHasChanges(false); showToast('Profile updated successfully'); }}>Save Profile</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notification Settings */}
          {activeTab === 'Notifications' && (
            <Card>
              <div className="p-5 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-900">Notification Preferences</h2>
                <p className="text-sm text-gray-500 mt-1">Control how and when you receive system alerts.</p>
              </div>
              <CardContent className="p-0">
                <div className="divide-y divide-gray-100">
                  {[
                    { id: 'appointments', label: 'Appointment Notifications', desc: 'Receive notifications about new and upcoming appointments.' },
                    { id: 'patients', label: 'Patient Updates', desc: 'Receive notifications when patient information changes.' },
                    { id: 'prescriptions', label: 'Prescription Alerts', desc: 'Receive prescription-related alerts.' },
                    { id: 'reports', label: 'Report Notifications', desc: 'Receive notifications when reports are generated.' },
                    { id: 'doctors', label: 'Doctor Availability', desc: 'Receive doctor availability updates.' },
                    { id: 'email', label: 'Email Notifications', desc: 'Receive important system notifications by email.' },
                    { id: 'sms', label: 'SMS Notifications', desc: 'Receive important alerts through SMS.' }
                  ].map((item) => (
                    <div key={item.id} className="p-5 flex justify-between items-center hover:bg-gray-50 transition-colors">
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{item.label}</p>
                        <p className="text-sm text-gray-500 mt-0.5">{item.desc}</p>
                      </div>
                      <Toggle 
                        checked={notifState[item.id as keyof typeof notifState]} 
                        onChange={(c) => setNotifState({...notifState, [item.id]: c})} 
                      />
                    </div>
                  ))}
                </div>
                <div className="p-5 border-t border-gray-100 flex justify-end bg-gray-50/50">
                  <Button variant="primary" onClick={handleSave}>Save Preferences</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Appearance Settings */}
          {activeTab === 'Appearance' && (
            <Card>
              <div className="p-5 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-900">Appearance</h2>
                <p className="text-sm text-gray-500 mt-1">Customize the visual presentation of CareFlow AI.</p>
              </div>
              <CardContent className="p-5 space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">Theme</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {['Light', 'Dark', 'System'].map(t => (
                      <button 
                        key={t}
                        onClick={() => { setAppearanceState({...appearanceState, theme: t}); markChanged(); }}
                        className={`p-3 border rounded-xl flex flex-col items-center justify-center gap-2 transition-all ${
                          appearanceState.theme === t ? 'border-blue-500 bg-blue-50/50 text-blue-700' : 'border-gray-200 hover:border-blue-300 text-gray-600'
                        }`}
                      >
                        {t === 'Light' ? <Monitor className="w-5 h-5"/> : t === 'Dark' ? <Globe className="w-5 h-5"/> : <Smartphone className="w-5 h-5"/>}
                        <span className="text-xs font-medium">{t}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">Accent Color</h3>
                  <div className="flex gap-3">
                    {[
                      {name: 'Blue', color: 'bg-blue-600'}, {name: 'Indigo', color: 'bg-indigo-600'}, 
                      {name: 'Emerald', color: 'bg-emerald-600'}, {name: 'Purple', color: 'bg-purple-600'}
                    ].map(c => (
                      <button 
                        key={c.name}
                        onClick={() => { setAppearanceState({...appearanceState, accent: c.name}); markChanged(); }}
                        className={`w-8 h-8 rounded-full ${c.color} flex items-center justify-center transition-transform hover:scale-110 ${appearanceState.accent === c.name ? 'ring-2 ring-offset-2 ring-gray-400' : ''}`}
                      >
                        {appearanceState.accent === c.name && <CheckCircle className="w-4 h-4 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">Compact Sidebar</p>
                    <p className="text-sm text-gray-500 mt-0.5">Use a collapsed sidebar layout.</p>
                  </div>
                  <Toggle checked={appearanceState.compactSidebar} onChange={c => setAppearanceState({...appearanceState, compactSidebar: c})} />
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">Enable Interface Animations</p>
                    <p className="text-sm text-gray-500 mt-0.5">Smooth transitions and visual effects.</p>
                  </div>
                  <Toggle checked={appearanceState.animations} onChange={c => setAppearanceState({...appearanceState, animations: c})} />
                </div>
                <div className="pt-4 border-t border-gray-100 flex justify-end">
                  <Button variant="primary" onClick={handleSave}>Save Changes</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Security Settings */}
          {activeTab === 'Security' && (
            <div className="space-y-6">
              <Card>
                <div className="p-5 border-b border-gray-100">
                  <h2 className="text-lg font-bold text-gray-900">Change Password</h2>
                </div>
                <CardContent className="p-5 space-y-4">
                  <Input label="Current Password" type="password" onChange={markChanged} />
                  <Input label="New Password" type="password" onChange={markChanged} />
                  <Input label="Confirm Password" type="password" onChange={markChanged} />
                  <div className="flex justify-end pt-2">
                    <Button variant="primary" onClick={() => { setHasChanges(false); showToast('Password updated successfully'); }}>Update Password</Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <div className="p-5 border-b border-gray-100">
                  <h2 className="text-lg font-bold text-gray-900">Two-Factor Authentication</h2>
                </div>
                <CardContent className="p-5 flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <ShieldAlert className="w-5 h-5 text-gray-400" />
                      <span className="font-medium text-gray-900">Status: <span className="text-gray-500 font-normal">Not Enabled</span></span>
                    </div>
                    <p className="text-sm text-gray-500">Protect your account with an extra layer of security.</p>
                  </div>
                  <Button variant="outline">Enable 2FA</Button>
                </CardContent>
              </Card>

              <Card>
                <div className="p-5 border-b border-gray-100">
                  <h2 className="text-lg font-bold text-gray-900">Active Sessions</h2>
                </div>
                <CardContent className="p-0">
                  <div className="divide-y divide-gray-100">
                    <div className="p-4 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <Monitor className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">Chrome — Windows</p>
                          <p className="text-xs text-emerald-600 font-medium">Current Session</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <Monitor className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">Edge — Windows</p>
                          <p className="text-xs text-gray-500">2 hours ago</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => showToast('Session revoked')}>Revoke</Button>
                    </div>
                    <div className="p-4 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <Smartphone className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">Mobile Chrome — Android</p>
                          <p className="text-xs text-gray-500">Yesterday</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => showToast('Session revoked')}>Revoke</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Users & Roles */}
          {activeTab === 'Users' && (
            <Card className="overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Users & Roles</h2>
                  <p className="text-sm text-gray-500 mt-1">Manage team access and permissions.</p>
                </div>
                <Button onClick={() => setIsAddUserOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" /> Add User
                </Button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left whitespace-nowrap">
                  <thead className="bg-gray-50 text-gray-500 border-b border-gray-200 uppercase text-xs font-semibold">
                    <tr>
                      <th className="px-6 py-4">User</th>
                      <th className="px-6 py-4">Role</th>
                      <th className="px-6 py-4">Department</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Last Active</th>
                      <th className="px-6 py-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {usersData.map(user => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-gray-900">{user.name}</p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </td>
                        <td className="px-6 py-4 text-gray-600">{user.role}</td>
                        <td className="px-6 py-4 text-gray-600">{user.department}</td>
                        <td className="px-6 py-4">
                          <Badge variant={user.status === 'Active' ? 'success' : 'default'}>{user.status}</Badge>
                        </td>
                        <td className="px-6 py-4 text-gray-500 text-xs">{user.lastActive}</td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex justify-center gap-2">
                             <Button variant="ghost" size="sm" className="h-8 px-2 text-gray-500 hover:text-blue-600" title="Edit">
                               <Edit className="w-4 h-4" />
                             </Button>
                             <Button variant="ghost" size="sm" className="h-8 px-2 text-gray-500 hover:text-red-600" title="Delete">
                               <Trash2 className="w-4 h-4" />
                             </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* Clinic Information */}
          {activeTab === 'Clinic' && (
            <Card>
              <div className="p-5 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-900">Clinic Information</h2>
                <p className="text-sm text-gray-500 mt-1">Primary details for reports, prescriptions, and portals.</p>
              </div>
              <CardContent className="p-5 space-y-6">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600 text-xl font-bold">
                    <Building className="w-8 h-8" />
                  </div>
                  <div>
                    <Button variant="outline" size="sm" onClick={markChanged}><Upload className="w-4 h-4 mr-2" /> Change Logo</Button>
                    <p className="text-xs text-gray-500 mt-2">Display logo for documents.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-gray-100">
                  <Input label="Clinic Name" defaultValue="CareFlow Medical Center" onChange={markChanged} />
                  <Input label="Phone" defaultValue="+1 (555) 987-6543" onChange={markChanged} />
                  <Input label="Email" defaultValue="contact@careflow.ai" onChange={markChanged} />
                  <Input label="Website" defaultValue="https://careflow.ai" onChange={markChanged} />
                  <div className="md:col-span-2">
                    <Input label="Address" defaultValue="123 Health Avenue, Medical District" onChange={markChanged} />
                  </div>
                  <Input label="City" defaultValue="New York" onChange={markChanged} />
                  <Input label="Country" defaultValue="United States" onChange={markChanged} />
                  <Input label="Postal Code" defaultValue="10001" onChange={markChanged} />
                </div>
                <div className="pt-4 border-t border-gray-100 flex justify-end">
                  <Button variant="primary" onClick={() => { setHasChanges(false); showToast('Clinic info saved'); }}>Save Clinic Information</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* AI Assistant Settings */}
          {activeTab === 'AI' && (
            <Card>
              <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">AI Assistant Settings</h2>
                  <p className="text-sm text-gray-500 mt-1">Configure intelligent features and interactions.</p>
                </div>
                <Badge variant="success">Enabled</Badge>
              </div>
              <CardContent className="p-5 space-y-6">
                <div className="space-y-2 text-sm bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
                  <div className="flex justify-between items-center">
                    <span className="text-indigo-800 font-medium">AI Mode</span>
                    <span className="text-indigo-900 font-bold">Demo Mode</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-indigo-800 font-medium">Provider</span>
                    <span className="text-indigo-900 font-bold">Local Assistant</span>
                  </div>
                </div>
                
                <div className="space-y-5">
                  <Select label="Response Style" onChange={markChanged} options={[
                    {label: 'Professional', value: 'Professional'}, 
                    {label: 'Concise', value: 'Concise'}, 
                    {label: 'Detailed', value: 'Detailed'}
                  ]} />
                  
                  <div className="flex justify-between items-center pt-2">
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">Show Suggested Questions</p>
                      <p className="text-sm text-gray-500 mt-0.5">Display smart prompts in the AI chat.</p>
                    </div>
                    <Toggle checked={true} onChange={markChanged} />
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">Save Conversation History</p>
                      <p className="text-sm text-gray-500 mt-0.5">Keep transcripts of AI interactions.</p>
                    </div>
                    <Toggle checked={false} onChange={markChanged} />
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex justify-end">
                  <Button variant="primary" onClick={() => { setHasChanges(false); showToast('AI Settings saved'); }}>Save AI Settings</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Data & Privacy */}
          {activeTab === 'Data' && (
            <div className="space-y-6">
              <Card>
                <div className="p-5 border-b border-gray-100">
                  <h2 className="text-lg font-bold text-gray-900">Data Management</h2>
                </div>
                <CardContent className="p-0">
                  <div className="divide-y divide-gray-100">
                    <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">Data Export</p>
                        <p className="text-sm text-gray-500 mt-0.5">Export your healthcare management data in CSV/JSON format.</p>
                      </div>
                      <Button variant="outline"><Download className="w-4 h-4 mr-2"/> Export Data</Button>
                    </div>
                    <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">Data Backup</p>
                        <p className="text-sm text-gray-500 mt-0.5">Last Backup: Today, 03:30 AM</p>
                      </div>
                      <Button variant="outline"><Database className="w-4 h-4 mr-2"/> Create Backup</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <div className="p-5 border-b border-gray-100">
                  <h2 className="text-lg font-bold text-gray-900">Privacy</h2>
                </div>
                <CardContent className="p-5 space-y-5">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">Analytics Tracking</p>
                      <p className="text-sm text-gray-500 mt-0.5">Help us improve by sending anonymous usage data.</p>
                    </div>
                    <Toggle checked={true} onChange={markChanged} />
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">Usage Statistics</p>
                      <p className="text-sm text-gray-500 mt-0.5">Enable local performance monitoring.</p>
                    </div>
                    <Toggle checked={false} onChange={markChanged} />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-red-100">
                <div className="p-5 border-b border-red-100 bg-red-50/30">
                  <h2 className="text-lg font-bold text-red-700 flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-2" /> Danger Zone
                  </h2>
                </div>
                <CardContent className="p-5 space-y-4 bg-red-50/10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-red-100 pb-4">
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">Clear Demo Data</p>
                      <p className="text-sm text-gray-500 mt-0.5">Remove all populated demo patients and appointments.</p>
                    </div>
                    <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => requestConfirm('Clear Demo Data?', 'Are you sure you want to clear all demo data?', () => showToast('Demo data cleared'))}>Clear Demo Data</Button>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">Reset Application</p>
                      <p className="text-sm text-gray-500 mt-0.5">Restore the application to its default demo state.</p>
                    </div>
                    <Button variant="primary" className="bg-red-600 hover:bg-red-700 focus:ring-red-500" onClick={() => requestConfirm('Reset Application?', 'This will restore the application to its default demo state. This action cannot be undone.', () => showToast('Application reset successful'))}>Reset Application</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Unsaved Changes Floating Bar */}
      {hasChanges && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] p-4 flex justify-between items-center z-40 animate-in slide-in-from-bottom-full md:left-64 lg:left-0 lg:max-w-[1600px] lg:mx-auto lg:rounded-t-xl lg:border-x">
          <p className="font-medium text-gray-900">You have unsaved changes</p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleDiscard}>Discard</Button>
            <Button variant="primary" onClick={handleSave}>Save Changes</Button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 bg-gray-900 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-in slide-in-from-bottom-2 z-50">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Add User Modal */}
      <Modal isOpen={isAddUserOpen} onClose={() => setIsAddUserOpen(false)} title="Add New User" maxWidth="lg">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setIsAddUserOpen(false); showToast('User created successfully'); }}>
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name" required />
            <Input label="Last Name" required />
          </div>
          <Input label="Email" type="email" required />
          <Input label="Phone" type="tel" />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Role" required options={[
              {label: 'Administrator', value: 'admin'}, {label: 'Doctor', value: 'doctor'}, 
              {label: 'Nurse', value: 'nurse'}, {label: 'Receptionist', value: 'reception'}
            ]} />
            <Select label="Department" required options={[
              {label: 'Management', value: 'mgt'}, {label: 'Cardiology', value: 'cardio'}, 
              {label: 'Pediatrics', value: 'ped'}, {label: 'Front Desk', value: 'front'}
            ]} />
          </div>
          <Select label="Status" required options={[
             {label: 'Active', value: 'Active'}, {label: 'Inactive', value: 'Inactive'}
          ]} />
          <div className="flex justify-end gap-3 pt-4 mt-2 border-t border-gray-100">
            <Button variant="outline" type="button" onClick={() => setIsAddUserOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Create User</Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <Modal isOpen={isConfirmOpen} onClose={() => setIsConfirmOpen(false)} title={confirmAction?.title || 'Confirm'} maxWidth="md">
        <div className="space-y-4">
          <p className="text-gray-600">{confirmAction?.msg}</p>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button variant="outline" onClick={() => setIsConfirmOpen(false)}>Cancel</Button>
            <Button variant="primary" className="bg-red-600 hover:bg-red-700" onClick={executeConfirm}>Confirm Action</Button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
