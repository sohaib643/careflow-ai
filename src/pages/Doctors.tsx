import { useState, useEffect } from 'react';
import { 
  Search, Plus, MoreVertical, Edit, Trash2, Mail, Phone, Calendar, 
  MapPin, Eye, Activity, Users, UserPlus, Filter, Clock, Shield,
  ChevronLeft, ChevronRight, Stethoscope, BriefcaseMedical
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Badge, type BadgeVariant } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { getDoctors, createDoctor, updateDoctor, deleteDoctor, getDepartments } from '../lib/api';

// Types
interface Doctor {
  id: string;
  doctorId: string;
  name: string;
  specialty: string;
  department: string;
  departmentId: string;
  experience: number;
  patients: number;
  availability: string;
  status: 'Active' | 'Inactive';
  email: string;
  phone: string;
  address: string;
  licenseNumber: string;
  consultationFee: string;
  education: string;
  certifications: string;
  languages: string;
  about: string;
  schedule: Record<string, string>;
  raw?: any;
}

const getStatusVariant = (status: string): BadgeVariant => {
  return status === 'Active' ? 'success' : 'default';
};

const getAvailabilityVariant = (avail: string): BadgeVariant => {
  switch (avail) {
    case 'Available': return 'success';
    case 'Busy': return 'error';
    case 'On Break': return 'warning';
    case 'Offline': return 'default';
    default: return 'default';
  }
};

const getAvailabilityDotColor = (avail: string): string => {
  switch (avail) {
    case 'Available': return 'bg-emerald-500';
    case 'Busy': return 'bg-red-500';
    case 'On Break': return 'bg-amber-500';
    case 'Offline': return 'bg-gray-400';
    default: return 'bg-gray-400';
  }
};

export function Doctors() {
  const [doctorsData, setDoctorsData] = useState<Doctor[]>([]);
  const [departmentsList, setDepartmentsList] = useState<{id: string, name: string}[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [docs, depts] = await Promise.all([getDoctors(), getDepartments()]);
      setDepartmentsList(depts);
      setDoctorsData(docs.map((d: any) => ({
        id: d.id,
        doctorId: d.doctorId,
        name: `Dr. ${d.firstName} ${d.lastName}`,
        specialty: d.specialty,
        department: d.department?.name || 'Unassigned',
        departmentId: d.departmentId,
        experience: parseInt(d.experience) || 0,
        patients: 0,
        availability: d.availability || 'Available',
        status: d.status,
        email: d.email || '',
        phone: d.phone || '',
        address: 'Clinic',
        licenseNumber: d.id,
        consultationFee: `$${d.consultationFee || 0}`,
        education: 'Unknown',
        certifications: 'Unknown',
        languages: 'English',
        about: 'No details.',
        schedule: {},
        raw: d
      })));
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  
  // Modals state
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');

  const handleDoctorSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError('');
    const form = new FormData(e.currentTarget);
    
    // Parse fee: drop $ if typed
    let fee = form.get('consultationFee') as string;
    if (fee && fee.startsWith('$')) fee = fee.substring(1);

    const data = {
      doctorId: formMode === 'edit' && selectedDoctor ? selectedDoctor.doctorId : `DOC-${Math.floor(Math.random() * 10000)}`,
      firstName: form.get('firstName'),
      lastName: form.get('lastName'),
      specialty: form.get('specialty'),
      departmentId: form.get('departmentId'),
      experience: form.get('experience'),
      consultationFee: parseFloat(fee) || 0,
      phone: form.get('phone') || null,
      email: form.get('email') || null,
      status: 'Active',
      availability: 'Available'
    };

    try {
      if (formMode === 'edit' && selectedDoctor) {
        await updateDoctor(selectedDoctor.id, data);
      } else {
        await createDoctor(data);
      }
      setIsFormModalOpen(false);
      await loadData();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save doctor');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteDoctor = async (doctor: Doctor) => {
    setOpenDropdownId(null);
    if (!window.confirm(`Are you sure you want to delete ${doctor.name}?`)) return;
    try {
      await deleteDoctor(doctor.id);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete doctor. They may have existing records.');
    }
  };

  // Filters
  const filteredDoctors = doctorsData.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          d.specialty.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          d.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = departmentFilter ? d.department === departmentFilter : true;
    const matchesSpec = specialtyFilter ? d.specialty === specialtyFilter : true;
    const matchesAvail = availabilityFilter ? d.availability === availabilityFilter : true;
    const matchesStatus = statusFilter ? d.status === statusFilter : true;
    return matchesSearch && matchesDept && matchesSpec && matchesAvail && matchesStatus;
  });

  const clearFilters = () => {
    setSearchTerm('');
    setDepartmentFilter('');
    setSpecialtyFilter('');
    setAvailabilityFilter('');
    setStatusFilter('');
  };

  const handleActionClick = (id: string) => {
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  const openProfile = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setIsProfileModalOpen(true);
    setOpenDropdownId(null);
  };

  const openSchedule = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setIsScheduleModalOpen(true);
    setOpenDropdownId(null);
  };

  const openAddForm = () => {
    setFormMode('add');
    setSelectedDoctor(null);
    setIsFormModalOpen(true);
  };

  const openEditForm = (doctor: Doctor) => {
    setFormMode('edit');
    setSelectedDoctor(doctor);
    setIsFormModalOpen(true);
    setOpenDropdownId(null);
  };

  // Derive unique options for filters
  const departments = Array.from(new Set(doctorsData.map(d => d.department)));
  const specialties = Array.from(new Set(doctorsData.map(d => d.specialty)));

  return (
    <div className="p-4 sm:p-6 max-w-[1600px] mx-auto space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Doctors</h1>
          <p className="text-sm text-gray-500 mt-1">Manage physicians, specialties, schedules, and availability.</p>
        </div>
        <Button onClick={openAddForm}>
          <UserPlus className="w-4 h-4 mr-2" /> Add New Doctor
        </Button>
      </div>

      {/* 2. Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Doctors</p>
              <h3 className="text-2xl font-bold text-gray-900">128</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Available Now</p>
              <h3 className="text-2xl font-bold text-gray-900 flex items-center">
                86 <span className="text-xs text-emerald-600 ml-2 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">Optimal</span>
              </h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">On Leave</p>
              <h3 className="text-2xl font-bold text-gray-900">12</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Specialists</p>
              <h3 className="text-2xl font-bold text-gray-900">94</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Search & Filters Toolbar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col xl:flex-row gap-4 items-start xl:items-center justify-between">
            <div className="relative w-full xl:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search doctors by name, specialty, or ID..." 
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex flex-col md:flex-row gap-3 w-full xl:w-auto items-start md:items-center">
              <div className="flex items-center gap-2 text-sm text-gray-600 font-medium whitespace-nowrap">
                <Filter className="w-4 h-4" /> Filters:
              </div>
              <div className="grid grid-cols-2 md:flex gap-3 w-full md:w-auto">
                <select 
                  className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                >
                  <option value="">Department</option>
                  {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                </select>
                <select 
                  className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                  value={specialtyFilter}
                  onChange={(e) => setSpecialtyFilter(e.target.value)}
                >
                  <option value="">Specialty</option>
                  {specialties.map(spec => <option key={spec} value={spec}>{spec}</option>)}
                </select>
                <select 
                  className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                  value={availabilityFilter}
                  onChange={(e) => setAvailabilityFilter(e.target.value)}
                >
                  <option value="">Availability</option>
                  <option value="Available">Available</option>
                  <option value="Busy">Busy</option>
                  <option value="On Break">On Break</option>
                  <option value="Offline">Offline</option>
                </select>
                <select 
                  className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
                {(searchTerm || departmentFilter || specialtyFilter || availabilityFilter || statusFilter) && (
                  <Button variant="ghost" size="sm" onClick={clearFilters} className="col-span-2 md:col-span-1 text-gray-500">
                    Reset
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 4. Doctors Table */}
      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading doctors...</div>
        ) : filteredDoctors.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="bg-gray-50 text-gray-500 border-b border-gray-200 uppercase text-xs font-semibold">
                <tr>
                  <th className="px-6 py-4">Doctor</th>
                  <th className="px-6 py-4">Specialty & Dept</th>
                  <th className="px-6 py-4">Experience</th>
                  <th className="px-6 py-4">Patients</th>
                  <th className="px-6 py-4">Availability</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredDoctors.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                            <img 
                              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(doc.name)}&background=e0f2fe&color=0369a1`} 
                              alt={doc.name} 
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <span className={`absolute bottom-0 right-0 w-3 h-3 border-2 border-white rounded-full ${getAvailabilityDotColor(doc.availability)}`}></span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{doc.name}</p>
                          <p className="text-xs text-gray-500">{doc.doctorId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-900 font-medium">{doc.specialty}</p>
                      <p className="text-xs text-gray-500">{doc.department}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {doc.experience} Years
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {doc.patients.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={getAvailabilityVariant(doc.availability)}>{doc.availability}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={getStatusVariant(doc.status)}>{doc.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-right relative">
                      <button 
                        onClick={() => handleActionClick(doc.id)}
                        className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <MoreVertical className="w-5 h-5" />
                      </button>
                      
                      {openDropdownId === doc.id && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setOpenDropdownId(null)}></div>
                          <div className="absolute right-8 top-10 w-48 bg-white border border-gray-100 rounded-lg shadow-lg z-20 py-1 flex flex-col text-left">
                            <button onClick={() => openProfile(doc)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                              <Eye className="w-4 h-4 mr-2 text-gray-400" /> View Profile
                            </button>
                            <button onClick={() => openEditForm(doc)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                              <Edit className="w-4 h-4 mr-2 text-gray-400" /> Edit Doctor
                            </button>
                            <button onClick={() => openSchedule(doc)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                              <Calendar className="w-4 h-4 mr-2 text-gray-400" /> View Schedule
                            </button>
                            <button className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                              <Users className="w-4 h-4 mr-2 text-gray-400" /> View Patients
                            </button>
                            <div className="h-px bg-gray-100 my-1"></div>
                            <button onClick={() => handleDeleteDoctor(doc)} className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center w-full">
                              <Trash2 className="w-4 h-4 mr-2 text-red-400" /> Delete Doctor
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">No doctors found</h3>
            <p className="text-gray-500 mt-1 max-w-sm">We couldn't find any doctors matching your current search criteria. Try adjusting your filters.</p>
            <Button variant="outline" className="mt-6" onClick={clearFilters}>Clear all filters</Button>
          </div>
        )}
        
        {/* Pagination */}
        {filteredDoctors.length > 0 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50/50">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Rows per page:</span>
              <select className="border border-gray-300 rounded text-sm px-2 py-1 bg-white outline-none">
                <option>10</option>
                <option>25</option>
                <option>50</option>
              </select>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500">1-{filteredDoctors.length} of {filteredDoctors.length}</span>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" className="px-2" disabled>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" className="px-2" disabled>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Profile Modal */}
      <Modal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} title="Doctor Profile" maxWidth="2xl">
        {selectedDoctor && (
          <div className="space-y-6">
            {/* Header / Avatar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-6 border-b border-gray-100">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden border-2 border-white shadow-sm">
                  <img 
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(selectedDoctor.name)}&background=e0f2fe&color=0369a1&size=128`} 
                    alt={selectedDoctor.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className={`absolute bottom-1 right-1 w-4 h-4 border-2 border-white rounded-full ${getAvailabilityDotColor(selectedDoctor.availability)}`}></span>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">{selectedDoctor.name}</h2>
                  <div className="flex gap-2">
                    <Badge variant={getStatusVariant(selectedDoctor.status)}>{selectedDoctor.status}</Badge>
                    <Badge variant={getAvailabilityVariant(selectedDoctor.availability)}>{selectedDoctor.availability}</Badge>
                  </div>
                </div>
                <p className="text-blue-600 font-medium text-sm mt-1">{selectedDoctor.specialty} • {selectedDoctor.department}</p>
                <p className="text-gray-500 text-sm mt-1">ID: {selectedDoctor.id} • {selectedDoctor.experience} Years Experience</p>
              </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 pb-6 border-b border-gray-100">
              {/* Left Column */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Contact Information</h3>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-900 flex items-center"><Mail className="w-4 h-4 mr-2 text-gray-400" /> {selectedDoctor.email}</p>
                    <p className="text-sm text-gray-900 flex items-center"><Phone className="w-4 h-4 mr-2 text-gray-400" /> {selectedDoctor.phone}</p>
                    <p className="text-sm text-gray-900 flex items-center"><MapPin className="w-4 h-4 mr-2 text-gray-400" /> {selectedDoctor.address}</p>
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Practice Details</h3>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-900"><span className="text-gray-500 w-24 inline-block">License:</span> {selectedDoctor.licenseNumber}</p>
                    <p className="text-sm text-gray-900"><span className="text-gray-500 w-24 inline-block">Fee:</span> <span className="font-medium text-emerald-600">{selectedDoctor.consultationFee}</span> / visit</p>
                    <p className="text-sm text-gray-900"><span className="text-gray-500 w-24 inline-block">Patients:</span> {selectedDoctor.patients.toLocaleString()}</p>
                  </div>
                </div>
              </div>
              
              {/* Right Column */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Professional Info</h3>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-900"><span className="text-gray-500 block mb-1">Education:</span> {selectedDoctor.education}</p>
                    <p className="text-sm text-gray-900"><span className="text-gray-500 block mb-1">Certifications:</span> {selectedDoctor.certifications}</p>
                    <p className="text-sm text-gray-900"><span className="text-gray-500 block mb-1">Languages:</span> {selectedDoctor.languages}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* About */}
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">About Doctor</h3>
              <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-100">{selectedDoctor.about}</p>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setIsProfileModalOpen(false)}>Close</Button>
              <Button variant="secondary" onClick={() => { setIsProfileModalOpen(false); openSchedule(selectedDoctor); }}>View Schedule</Button>
              <Button variant="primary" onClick={() => { setIsProfileModalOpen(false); openEditForm(selectedDoctor); }}>Edit Profile</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Doctor Modal */}
      <Modal 
        isOpen={isFormModalOpen} 
        onClose={() => { setIsFormModalOpen(false); setFormError(''); }} 
        title={formMode === 'add' ? "Add New Doctor" : "Edit Doctor Profile"} 
        maxWidth="3xl"
      >
        <form className="space-y-6" onSubmit={handleDoctorSubmit}>
          {formError && <div className="bg-red-50 text-red-700 p-3 rounded-md text-sm">{formError}</div>}
          
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">Personal Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input name="firstName" label="First Name" placeholder="e.g. Emily" defaultValue={formMode === 'edit' && selectedDoctor ? selectedDoctor.raw?.firstName : ''} required />
              <Input name="lastName" label="Last Name" placeholder="e.g. Carter" defaultValue={formMode === 'edit' && selectedDoctor ? selectedDoctor.raw?.lastName : ''} required />
              <Input name="dateOfBirth" label="Date of Birth" type="date" />
              <Select name="gender" label="Gender" options={[{label: 'Select Gender', value: ''}, {label: 'Male', value: 'Male'}, {label: 'Female', value: 'Female'}]} />
            </div>
          </div>

          <div className="h-px bg-gray-100"></div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">Professional Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <Select name="departmentId" label="Department" defaultValue={formMode === 'edit' && selectedDoctor ? selectedDoctor.departmentId : ''} options={[
                {label: 'Select Dept', value: ''}, ...departmentsList.map(d => ({label: d.name, value: d.id}))
              ]} required />
              <Input name="specialty" label="Specialty" placeholder="e.g. Cardiologist" defaultValue={formMode === 'edit' && selectedDoctor ? selectedDoctor.specialty : ''} required />
              <Input name="licenseNumber" label="License Number" placeholder="e.g. MD-123456" defaultValue={formMode === 'edit' && selectedDoctor ? selectedDoctor.licenseNumber : ''} />
              <Input name="experience" label="Years of Experience" type="number" min="0" placeholder="0" defaultValue={formMode === 'edit' && selectedDoctor ? selectedDoctor.experience : ''} />
              <Input name="consultationFee" label="Consultation Fee" placeholder="e.g. $150" defaultValue={formMode === 'edit' && selectedDoctor ? selectedDoctor.raw?.consultationFee : ''} />
            </div>
          </div>

          <div className="h-px bg-gray-100"></div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">Contact Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input name="phone" label="Phone Number" placeholder="(555) 000-0000" type="tel" defaultValue={formMode === 'edit' && selectedDoctor ? selectedDoctor.phone : ''} required />
              <Input name="email" label="Email Address" placeholder="doctor@careflow.com" type="email" defaultValue={formMode === 'edit' && selectedDoctor ? selectedDoctor.email : ''} required />
              <div className="sm:col-span-2">
                <Input name="address" label="Clinic Address / Room" placeholder="e.g. Clinic Room 102" defaultValue={formMode === 'edit' && selectedDoctor ? selectedDoctor.address : ''} />
              </div>
            </div>
          </div>

          <div className="h-px bg-gray-100"></div>

          {/* Schedule fields would go here, simplified for UI demo */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">Schedule Configuration</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <Select name="workingDays" label="Working Days" options={[
                {label: 'Monday - Friday', value: 'Mon-Fri'}, {label: 'Monday - Saturday', value: 'Mon-Sat'}, {label: 'Custom', value: 'Custom'}
              ]} />
              <div className="grid grid-cols-2 gap-2">
                <Input name="startTime" label="Start Time" type="time" defaultValue="09:00" />
                <Input name="endTime" label="End Time" type="time" defaultValue="17:00" />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button variant="outline" type="button" onClick={() => { setIsFormModalOpen(false); setFormError(''); }} disabled={isSubmitting}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : formMode === 'add' ? 'Add Doctor' : 'Save Changes'}</Button>
          </div>
        </form>
      </Modal>

      {/* Schedule View Modal */}
      <Modal isOpen={isScheduleModalOpen} onClose={() => setIsScheduleModalOpen(false)} title="Doctor Schedule" maxWidth="md">
        {selectedDoctor && (
           <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden">
                <img 
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(selectedDoctor.name)}&background=e0f2fe&color=0369a1`} 
                  alt={selectedDoctor.name} 
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{selectedDoctor.name}</h3>
                <p className="text-xs text-gray-500">Weekly Availability</p>
              </div>
            </div>

            <div className="space-y-3">
              {Object.entries(selectedDoctor.schedule).map(([day, time]) => (
                <div key={day} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 bg-gray-50">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-900 w-24">{day}</span>
                  </div>
                  <span className={`text-sm ${time === 'Off' ? 'text-gray-400 italic' : 'text-blue-600 font-medium'}`}>
                    {time}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="outline" onClick={() => setIsScheduleModalOpen(false)}>Close</Button>
            </div>
           </div>
        )}
      </Modal>

    </div>
  );
}
