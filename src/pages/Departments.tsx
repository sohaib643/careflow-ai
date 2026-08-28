import React, { useState, useEffect } from 'react';
import { 
  Building2, Users, Stethoscope, Search, Filter, 
  MoreVertical, Edit, Trash2, Eye, Plus, Calendar, Clock,
  Heart, Brain, Bone, Baby, Syringe, AlertCircle, Smile, 
  CheckCircle, X
} from 'lucide-react';
import { getDepartments, createDepartment, updateDepartment, deleteDepartment, getDoctors, getAppointments } from '../lib/api';
import { Card, CardContent } from '../components/ui/Card';
import { Badge, type BadgeVariant } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';

// Types
interface Doctor {
  id: string;
  doctorId: string;
  firstName: string;
  lastName: string;
  specialty: string;
  experience?: string;
  availability?: string;
  status: string;
}

interface Appointment {
  id: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  appointmentType: string;
  status: string;
  patient?: {
    firstName: string;
    lastName: string;
  };
  doctor?: {
    firstName: string;
    lastName: string;
  };
  departmentId: string;
}

interface Department {
  id: string;
  name: string;
  type: string;
  description: string | null;
  phone: string | null;
  location: string | null;
  status: 'Active' | 'Inactive';
  headDoctorId: string | null;
  headDoctor?: Doctor | null;
  doctors: Doctor[];
  appointments?: Appointment[];
  // Calculated fields for UI
  icon?: string;
  services?: string[];
}

const renderIcon = (iconName?: string, className = "w-6 h-6") => {
  switch (iconName) {
    case 'Heart': return <Heart className={className} />;
    case 'Brain': return <Brain className={className} />;
    case 'Bone': return <Bone className={className} />;
    case 'Baby': return <Baby className={className} />;
    case 'Syringe': return <Syringe className={className} />;
    case 'AlertCircle': return <AlertCircle className={className} />;
    case 'Smile': return <Smile className={className} />;
    default: return <Stethoscope className={className} />;
  }
};

const getStatusVariant = (status: string): BadgeVariant => {
  return status === 'Active' ? 'success' : 'default';
};

const getDoctorAvailabilityVariant = (avail?: string): BadgeVariant => {
  switch (avail) {
    case 'Available': return 'success';
    case 'Busy': return 'warning';
    case 'Offline': return 'default';
    default: return 'default';
  }
};

const getApptStatusVariant = (status: string): BadgeVariant => {
  switch (status) {
    case 'Confirmed': return 'success';
    case 'Pending': return 'warning';
    case 'Completed': return 'info';
    case 'Cancelled': return 'error';
    default: return 'default';
  }
};

export function Departments() {
  const [departmentsData, setDepartmentsData] = useState<Department[]>([]);
  const [doctorsList, setDoctorsList] = useState<Doctor[]>([]);
  const [appointmentsList, setAppointmentsList] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [allDoctors, setAllDoctors] = useState<any[]>([]);
  
  const loadDepartments = async () => {
    setIsLoading(true);
    try {
      const data = await getDepartments();
      setDepartmentsData(data.map((d: any) => ({
        id: d.id,
        name: d.name,
        type: d.type || 'General',
        headId: d.headDoctorId || '',
        headName: d.headDoctor?.firstName ? 'Dr. ' + d.headDoctor.firstName + ' ' + d.headDoctor.lastName : 'Unknown',
        doctorsCount: d.doctors?.length || 0,
        staffCount: 0,
        patientsToday: 0,
        status: d.status || 'Active',
        description: d.description || 'No description',
        contactPhone: d.phone || 'N/A',
        contactEmail: d.email || 'N/A',
        location: d.location || 'N/A',
        doctors: d.doctors || [],
        services: [] // Default for now
      })));
      const docs = await getDoctors();
      setAllDoctors(docs);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  
  // Modals state
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDoctorsModalOpen, setIsDoctorsModalOpen] = useState(false);
  const [isAppointmentsModalOpen, setIsAppointmentsModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');

  const [doctorSearch, setDoctorSearch] = useState('');

  const filteredDepartments = departmentsData.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (d.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter ? d.status === statusFilter : true;
    const matchesType = typeFilter ? d.type === typeFilter : true;
    return matchesSearch && matchesStatus && matchesType;
  });

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setTypeFilter('');
  };

  const handleActionClick = (id: string) => {
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  const openView = (dept: Department) => {
    setSelectedDept(dept);
    setIsViewModalOpen(true);
    setOpenDropdownId(null);
  };

  const openAddForm = () => {
    setFormMode('add');
    setSelectedDept(null);
    setIsFormModalOpen(true);
  };

  const openEditForm = (dept: Department) => {
    setFormMode('edit');
    setSelectedDept(dept);
    setIsFormModalOpen(true);
    setOpenDropdownId(null);
  };

  const openDoctors = (dept: Department) => {
    setSelectedDept(dept);
    setDoctorSearch('');
    setIsDoctorsModalOpen(true);
    setOpenDropdownId(null);
  };

  const openAppointments = async (dept: Department) => {
    setSelectedDept(dept);
    setIsAppointmentsModalOpen(true);
    setOpenDropdownId(null);
    try {
      const data = await getAppointments();
      setAppointmentsList(data.filter((a: Appointment) => a.departmentId === dept.id));
    } catch (err) {
      console.error(err);
      setAppointmentsList([]);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return;
    try {
      await deleteDepartment(id);
      loadDepartments();
    } catch (err) {
      console.error(err);
    }
    setOpenDropdownId(null);
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name') as string,
      type: formData.get('type') as string,
      status: formData.get('status') as string,
      description: formData.get('description') as string,
      location: formData.get('location') as string,
      headDoctorId: formData.get('headDoctorId') as string || null,
    };

    try {
      if (formMode === 'add') {
        await createDepartment(data);
      } else if (selectedDept) {
        await updateDepartment(selectedDept.id, data);
      }
      setIsFormModalOpen(false);
      loadDepartments();
    } catch (err) {
      console.error(err);
    }
  };

  // Stats
  const totalDepartments = departmentsData.length;
  const activeDepartments = departmentsData.filter(d => d.status === 'Active').length;
  const inactiveDepartments = departmentsData.filter(d => d.status === 'Inactive').length;
  const totalDoctors = departmentsData.reduce((acc, d) => acc + (d.doctors?.length || 0), 0);

  const deptDoctors = selectedDept?.doctors || [];
  const filteredDeptDoctors = deptDoctors.filter(d => 
    `${d.firstName} ${d.lastName}`.toLowerCase().includes(doctorSearch.toLowerCase()) || 
    d.specialty.toLowerCase().includes(doctorSearch.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 max-w-[1600px] mx-auto space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Departments</h1>
          <p className="text-sm text-gray-500 mt-1">Manage hospital departments, specialties, doctors, and patient services.</p>
        </div>
        <Button onClick={openAddForm}>
          <Plus className="w-4 h-4 mr-2" /> Add Department
        </Button>
      </div>

      {/* 2. Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Departments</p>
              <h3 className="text-2xl font-bold text-gray-900">{totalDepartments}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Active Departments</p>
              <h3 className="text-2xl font-bold text-gray-900">{activeDepartments}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Doctors</p>
              <h3 className="text-2xl font-bold text-gray-900">{totalDoctors}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-red-50 text-red-600 rounded-lg">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Inactive Departments</p>
              <h3 className="text-2xl font-bold text-gray-900">{inactiveDepartments}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Search & Filters Toolbar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search departments by name or description..." 
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto items-start sm:items-center">
              <div className="flex items-center gap-2 text-sm text-gray-600 font-medium whitespace-nowrap">
                <Filter className="w-4 h-4" /> Filters:
              </div>
              <div className="grid grid-cols-2 sm:flex gap-3 w-full sm:w-auto">
                <select 
                  className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
                <select 
                  className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="">Department Type</option>
                  <option value="Specialized">Specialized</option>
                  <option value="General">General</option>
                  <option value="Emergency">Emergency</option>
                </select>
                {(searchTerm || statusFilter || typeFilter) && (
                  <Button variant="ghost" size="sm" onClick={clearFilters} className="col-span-2 sm:col-span-1 text-gray-500">
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 4. Department Cards Grid */}
      {filteredDepartments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredDepartments.map((dept) => (
            <Card key={dept.id} className="hover:shadow-md transition-all hover:border-blue-100 group">
              <CardContent className="p-0">
                <div className="p-5 border-b border-gray-100 relative">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        {renderIcon(dept.icon)}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg">{dept.name}</h3>
                        <p className="text-xs text-gray-500 mt-0.5">{dept.id.slice(0,8)} • {dept.type}</p>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <button 
                        onClick={() => handleActionClick(dept.id)}
                        className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none"
                      >
                        <MoreVertical className="w-5 h-5" />
                      </button>
                      
                      {openDropdownId === dept.id && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setOpenDropdownId(null)}></div>
                          <div className="absolute right-0 top-10 w-48 bg-white border border-gray-100 rounded-lg shadow-lg z-20 py-1 flex flex-col text-left">
                            <button onClick={() => openView(dept)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                              <Eye className="w-4 h-4 mr-2 text-gray-400" /> View Department
                            </button>
                            <button onClick={() => openEditForm(dept)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                              <Edit className="w-4 h-4 mr-2 text-gray-400" /> Edit Department
                            </button>
                            <div className="h-px bg-gray-100 my-1"></div>
                            <button onClick={() => openDoctors(dept)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                              <Stethoscope className="w-4 h-4 mr-2 text-gray-400" /> View Doctors
                            </button>
                            <button onClick={() => openAppointments(dept)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                              <Calendar className="w-4 h-4 mr-2 text-gray-400" /> View Appointments
                            </button>
                            <div className="h-px bg-gray-100 my-1"></div>
                            <button onClick={() => handleDelete(dept.id)} className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center w-full">
                              <Trash2 className="w-4 h-4 mr-2 text-red-400" /> Delete Department
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-4 leading-relaxed line-clamp-2 min-h-[40px]">{dept.description || 'No description provided'}</p>
                </div>
                
                <div className="p-5 bg-gray-50/50">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Doctors</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">{dept.doctors?.length || 0}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Location</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">{dept.location || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Appts</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">{dept.appointments?.length || 0}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Status</p>
                      <div className="mt-1 flex items-center">
                        <span className={`w-2 h-2 rounded-full mr-2 ${dept.status === 'Active' ? 'bg-emerald-500' : 'bg-gray-400'}`}></span>
                        <Badge variant={getStatusVariant(dept.status)} className="px-2 py-0 text-[10px]">{dept.status}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white border border-gray-200 rounded-xl">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Building2 className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">No departments found</h3>
          <p className="text-gray-500 mt-1 max-w-sm">We couldn't find any departments matching your current search criteria. Try adjusting your filters.</p>
          <Button variant="outline" className="mt-6" onClick={clearFilters}>Clear all filters</Button>
        </div>
      )}

      {/* 7. View Department Modal */}
      <Modal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} title="Department Overview" maxWidth="2xl">
        {selectedDept && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                  {renderIcon(selectedDept.icon, "w-8 h-8")}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedDept.name}</h2>
                  <p className="text-sm text-gray-500 mt-1">{selectedDept.id} • {selectedDept.type} Department</p>
                </div>
              </div>
              <Badge variant={getStatusVariant(selectedDept.status)}>{selectedDept.status}</Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-4 border-b border-gray-100">
               <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Description</h3>
                  <p className="text-sm text-gray-800 leading-relaxed">{selectedDept.description || 'No description provided.'}</p>
               </div>
               <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Location</h3>
                  <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded border border-gray-100">{selectedDept.location || 'N/A'}</p>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-gray-100 text-center">
               <div className="bg-blue-50/50 p-3 rounded-lg">
                 <p className="text-xs text-blue-600 font-semibold uppercase">Total Doctors</p>
                 <p className="text-xl font-bold text-gray-900 mt-1">{selectedDept.doctors?.length || 0}</p>
               </div>
               <div className="bg-amber-50/50 p-3 rounded-lg">
                 <p className="text-xs text-amber-600 font-semibold uppercase">Appointments</p>
                 <p className="text-xl font-bold text-gray-900 mt-1">{selectedDept.appointments?.length || 0}</p>
               </div>
            </div>

            {selectedDept.headDoctor && (
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Head of Department</h3>
                <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden">
                    <img 
                      src={`https://ui-avatars.com/api/?name=${encodeURIComponent(`${selectedDept.headDoctor.firstName} ${selectedDept.headDoctor.lastName}`)}&background=e0f2fe&color=0369a1`} 
                      alt="Doctor"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">Dr. {selectedDept.headDoctor.firstName} {selectedDept.headDoctor.lastName}</h4>
                    <p className="text-sm text-gray-500">{selectedDept.headDoctor.specialty}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>Close</Button>
              <Button variant="primary" onClick={() => { setIsViewModalOpen(false); openEditForm(selectedDept); }}>Edit Department</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* 8. Add / Edit Department Modal */}
      <Modal 
        isOpen={isFormModalOpen} 
        onClose={() => setIsFormModalOpen(false)} 
        title={formMode === 'add' ? "Add New Department" : "Edit Department"} 
        maxWidth="2xl"
      >
        <form className="space-y-6" onSubmit={handleFormSubmit}>
          
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">Department Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Department Name" name="name" placeholder="e.g. Cardiology" defaultValue={formMode === 'edit' && selectedDept ? selectedDept.name : ''} required />
              <Select label="Department Type" name="type" defaultValue={formMode === 'edit' && selectedDept ? selectedDept.type : ''} options={[
                {label: 'Select Type', value: ''}, {label: 'Specialized', value: 'Specialized'}, 
                {label: 'General', value: 'General'}, {label: 'Emergency', value: 'Emergency'}
              ]} required />
              <Select label="Status" name="status" defaultValue={formMode === 'edit' && selectedDept ? selectedDept.status : 'Active'} options={[
                {label: 'Active', value: 'Active'}, {label: 'Inactive', value: 'Inactive'}
              ]} required />
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea 
                  name="description"
                  className="block w-full rounded-lg border-gray-300 border bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
                  rows={2}
                  placeholder="Brief description of the department..."
                  defaultValue={formMode === 'edit' && selectedDept ? (selectedDept.description || '') : ''}
                ></textarea>
              </div>
              <div className="sm:col-span-2">
                 <Input label="Location" name="location" placeholder="e.g. Building A, 2nd Floor" defaultValue={formMode === 'edit' && selectedDept ? (selectedDept.location || '') : ''} />
              </div>
            </div>
          </div>

          <div className="h-px bg-gray-100"></div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">Management</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <Select label="Head of Department" name="headDoctorId" defaultValue={formMode === 'edit' && selectedDept ? (selectedDept.headDoctorId || '') : ''} options={[
                {label: 'None', value: ''},
                ...doctorsList.map(doc => ({ label: `Dr. ${doc.firstName} ${doc.lastName} (${doc.specialty})`, value: doc.id }))
              ]} />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button variant="outline" type="button" onClick={() => setIsFormModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit">{formMode === 'add' ? 'Add Department' : 'Save Changes'}</Button>
          </div>
        </form>
      </Modal>

      {/* 10. Doctors by Department Modal */}
      <Modal isOpen={isDoctorsModalOpen} onClose={() => setIsDoctorsModalOpen(false)} title={`Doctors - ${selectedDept?.name}`} maxWidth="3xl">
        <div className="space-y-4">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search doctors..." 
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={doctorSearch}
              onChange={(e) => setDoctorSearch(e.target.value)}
            />
          </div>
          
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-gray-50 text-gray-500 border-b border-gray-200 uppercase text-xs font-semibold">
                  <tr>
                    <th className="px-6 py-3">Doctor</th>
                    <th className="px-6 py-3">Specialty</th>
                    <th className="px-6 py-3">Experience</th>
                    <th className="px-6 py-3">Availability</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredDeptDoctors.map(doc => (
                    <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden">
                            <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(`${doc.firstName} ${doc.lastName}`)}&background=e0f2fe&color=0369a1`} alt={doc.firstName} className="w-full h-full object-cover"/>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">Dr. {doc.firstName} {doc.lastName}</p>
                            <p className="text-xs text-gray-500">{doc.doctorId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-gray-700">{doc.specialty}</td>
                      <td className="px-6 py-3 text-gray-700">{(doc.experience || 0) || 'N/A'} Years</td>
                      <td className="px-6 py-3">
                        <Badge variant={getDoctorAvailabilityVariant(doc.availability)}>{doc.availability || 'Unknown'}</Badge>
                      </td>
                    </tr>
                  ))}
                  {filteredDeptDoctors.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                        No doctors found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="flex justify-end">
             <Button variant="outline" onClick={() => setIsDoctorsModalOpen(false)}>Close</Button>
          </div>
        </div>
      </Modal>

      {/* 11. Appointments by Department Modal */}
      <Modal isOpen={isAppointmentsModalOpen} onClose={() => setIsAppointmentsModalOpen(false)} title={`Appointments - ${selectedDept?.name}`} maxWidth="3xl">
        <div className="space-y-4">
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-gray-50 text-gray-500 border-b border-gray-200 uppercase text-xs font-semibold">
                  <tr>
                    <th className="px-6 py-3">Patient</th>
                    <th className="px-6 py-3">Doctor</th>
                    <th className="px-6 py-3">Date & Time</th>
                    <th className="px-6 py-3">Type</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {appointmentsList.map(app => (
                    <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3 font-medium text-gray-900">{app.patient ? `${app.patient.firstName} ${app.patient.lastName}` : 'Unknown'}</td>
                      <td className="px-6 py-3 text-gray-700">{app.doctor ? `Dr. ${app.doctor.firstName} ${app.doctor.lastName}` : 'Unknown'}</td>
                      <td className="px-6 py-3">
                        <p className="text-gray-900">{new Date(app.appointmentDate).toLocaleDateString()}</p>
                        <p className="text-xs text-gray-500 flex items-center mt-0.5"><Clock className="w-3 h-3 mr-1"/> {app.startTime}</p>
                      </td>
                      <td className="px-6 py-3 text-gray-700">{app.appointmentType}</td>
                      <td className="px-6 py-3">
                        <Badge variant={getApptStatusVariant(app.status)}>{app.status}</Badge>
                      </td>
                    </tr>
                  ))}
                  {appointmentsList.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                        No appointments found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="flex justify-end">
             <Button variant="outline" onClick={() => setIsAppointmentsModalOpen(false)}>Close</Button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
