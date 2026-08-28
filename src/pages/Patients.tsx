import { useState, useEffect } from 'react';
import { 
  Users, UserPlus, UserCheck, UserMinus, Search, Filter, 
  MoreVertical, FileText, Edit, Trash2, Eye, ChevronLeft, ChevronRight
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Badge, type BadgeVariant } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { getPatients, createPatient, updatePatient, deletePatient } from '../lib/api';

// Types
interface Patient {
  id: string;
  patientId: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  bloodGroup: string;
  doctor: string;
  lastVisit: string;
  upcomingVisit: string;
  status: 'Active' | 'Inactive' | 'Pending';
  address: string;
  emergencyContact: string;
  medicalSummary: string;
  raw?: any;
}

const getStatusVariant = (status: string): BadgeVariant => {
  switch (status.toLowerCase()) {
    case 'active': return 'success';
    case 'inactive': return 'default';
    case 'pending': return 'warning';
    default: return 'default';
  }
};

export function Patients() {
  const [patientsData, setPatientsData] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  const loadPatients = async () => {
    try {
      setIsLoading(true);
      const data = await getPatients();
      const mapped = data.map((p: any) => ({
        id: p.id,
        patientId: p.patientId,
        name: `\${p.firstName} \${p.lastName}`,
        age: new Date().getFullYear() - new Date(p.dateOfBirth).getFullYear(),
        gender: p.gender,
        phone: p.phone || '',
        email: p.email || '',
        bloodGroup: p.bloodGroup || 'Unknown',
        doctor: 'Unassigned',
        lastVisit: p.appointments && p.appointments.filter((a: any) => new Date(a.appointmentDate) < new Date())[0] ? new Date(p.appointments.filter((a: any) => new Date(a.appointmentDate) < new Date())[0].appointmentDate).toLocaleDateString() : 'None',
        upcomingVisit: p.appointments && p.appointments.filter((a: any) => new Date(a.appointmentDate) >= new Date()).reverse()[0] ? new Date(p.appointments.filter((a: any) => new Date(a.appointmentDate) >= new Date()).reverse()[0].appointmentDate).toLocaleDateString() : 'None',
        status: p.status,
        address: p.address || '',
        emergencyContact: p.emergencyContact || '',
        medicalSummary: 'No summary available.',
        raw: p
      }));
      setPatientsData(mapped);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Failed to load patients');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  
  const [patientToEdit, setPatientToEdit] = useState<Patient | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handlePatientSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError('');
    const form = new FormData(e.currentTarget);
    const data = {
      patientId: patientToEdit?.patientId || `PT-\${Math.floor(Math.random() * 10000)}`,
      firstName: form.get('firstName'),
      lastName: form.get('lastName'),
      dateOfBirth: new Date(form.get('dateOfBirth') as string).toISOString(),
      gender: form.get('gender'),
      phone: form.get('phone') || null,
      email: form.get('email') || null,
      address: form.get('address') || null,
      bloodGroup: form.get('bloodGroup') || null,
      emergencyContact: form.get('emergencyContact') || null
    };

    try {
      if (patientToEdit) {
        await updatePatient(patientToEdit.id, data);
      } else {
        await createPatient(data);
      }
      setIsAddModalOpen(false);
      setPatientToEdit(null);
      await loadPatients();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save patient');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (patient: Patient) => {
    setPatientToEdit(patient);
    setIsAddModalOpen(true);
    setOpenDropdownId(null);
  };

  const handleDeleteClick = async (patient: Patient) => {
    setOpenDropdownId(null);
    if (!window.confirm(`Are you sure you want to delete \${patient.name}?`)) return;
    try {
      await deletePatient(patient.id);
      await loadPatients();
    } catch (err: any) {
      alert(err.message || 'Failed to delete patient. They may have existing records.');
    }
  };

  // Filters
  const filteredPatients = patientsData.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.id.toLowerCase().includes(searchTerm.toLowerCase()) || p.phone.includes(searchTerm);
    const matchesStatus = statusFilter ? p.status === statusFilter : true;
    const matchesGender = genderFilter ? p.gender === genderFilter : true;
    return matchesSearch && matchesStatus && matchesGender;
  });

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setGenderFilter('');
  };

  const handleActionClick = (id: string) => {
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  const viewProfile = (patient: Patient) => {
    setSelectedPatient(patient);
    setOpenDropdownId(null);
  };

  return (
    <div className="p-4 sm:p-6 max-w-[1600px] mx-auto space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Patients</h1>
          <p className="text-sm text-gray-500 mt-1">Manage patient information, medical history, and appointments.</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <UserPlus className="w-4 h-4 mr-2" /> Add New Patient
        </Button>
      </div>

            {/* 2. Statistics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Patients</p>
              <h3 className="text-2xl font-bold text-gray-900">{patientsData.length}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
              <UserPlus className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">New This Month</p>
              <h3 className="text-2xl font-bold text-gray-900 flex items-center">
                {patientsData.filter(p => new Date(p.raw?.createdAt) >= new Date(Date.now() - 30*24*60*60*1000)).length} 
              </h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Active Patients</p>
              <h3 className="text-2xl font-bold text-gray-900">{patientsData.filter(p => p.status === 'Active').length}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-gray-50 text-gray-600 rounded-lg">
              <UserMinus className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Inactive Patients</p>
              <h3 className="text-2xl font-bold text-gray-900">{patientsData.filter(p => p.status === 'Inactive').length}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Search & Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search by name, ID, or phone..." 
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
              <div className="flex items-center gap-2 text-sm text-gray-600 font-medium whitespace-nowrap">
                <Filter className="w-4 h-4" /> Filter:
              </div>
              <select 
                className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Pending">Pending</option>
              </select>
              <select 
                className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
              >
                <option value="">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
<div className="p-8 text-center text-gray-500">Loading patients...</div>
) : filteredPatients.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="bg-gray-50 text-gray-500 border-b border-gray-200 uppercase text-xs font-semibold">
                <tr>
                  <th className="px-6 py-4">Patient</th>
                  <th className="px-6 py-4">ID / Age</th>
                  <th className="px-6 py-4">Contact</th>
                  <th className="px-6 py-4">Assigned Doctor</th>
                  <th className="px-6 py-4">Last Visit</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPatients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">
                          {patient.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{patient.name}</p>
                          <p className="text-xs text-gray-500">{patient.gender}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-900 font-medium">{patient.patientId}</p>
                      <p className="text-xs text-gray-500">{patient.age} yrs</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-900">{patient.phone}</p>
                      <p className="text-xs text-gray-500">{patient.email}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {patient.doctor}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {patient.lastVisit}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={getStatusVariant(patient.status)}>{patient.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-right relative">
                      <button 
                        onClick={() => handleActionClick(patient.id)}
                        className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <MoreVertical className="w-5 h-5" />
                      </button>
                      
                      {openDropdownId === patient.id && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setOpenDropdownId(null)}></div>
                          <div className="absolute right-8 top-10 w-48 bg-white border border-gray-100 rounded-lg shadow-lg z-20 py-1 flex flex-col text-left">
                            <button onClick={() => viewProfile(patient)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                              <Eye className="w-4 h-4 mr-2 text-gray-400" /> View Profile
                            </button>
                            <button onClick={() => handleEditClick(patient)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
<Edit className="w-4 h-4 mr-2 text-gray-400" /> Edit Patient
</button>
                            <button className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                              <FileText className="w-4 h-4 mr-2 text-gray-400" /> Medical Records
                            </button>
                            <div className="h-px bg-gray-100 my-1"></div>
                            <button onClick={() => handleDeleteClick(patient)} className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center w-full">
<Trash2 className="w-4 h-4 mr-2 text-red-400" /> Delete Patient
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
            <h3 className="text-lg font-medium text-gray-900">No patients found</h3>
            <p className="text-gray-500 mt-1 max-w-sm">We couldn't find any patients matching your current search criteria. Try adjusting your filters.</p>
            <Button variant="outline" className="mt-6" onClick={clearFilters}>Clear all filters</Button>
          </div>
        )}
        
        {/* Pagination */}
        {filteredPatients.length > 0 && (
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
              <span className="text-sm text-gray-500">1-8 of {filteredPatients.length}</span>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" className="px-2" disabled>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" className="px-2">
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* 5. Add Patient Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => { setIsAddModalOpen(false); setPatientToEdit(null); setFormError(''); }} title={patientToEdit ? "Edit Patient" : "Add New Patient"} maxWidth="2xl">
        <form className="space-y-6" onSubmit={handlePatientSubmit}>
          {formError && <div className="bg-red-50 text-red-700 p-3 rounded-md text-sm">{formError}</div>}
          
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">Personal Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input name="firstName" label="First Name" placeholder="e.g. John" defaultValue={patientToEdit?.name.split(' ')[0] || ''} required />
              <Input name="lastName" label="Last Name" placeholder="e.g. Doe" defaultValue={patientToEdit?.name.split(' ').slice(1).join(' ') || ''} required />
              <Input name="dateOfBirth" label="Date of Birth" type="date" defaultValue={patientToEdit ? patientToEdit.raw.dateOfBirth.split('T')[0] : ''} required />
              <Select name="gender" label="Gender" defaultValue={patientToEdit?.gender || ''} options={[{label: 'Select Gender', value: ''}, {label: 'Male', value: 'Male'}, {label: 'Female', value: 'Female'}, {label: 'Other', value: 'Other'}]} required />
            </div>
          </div>

          <div className="h-px bg-gray-100"></div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">Contact Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input name="phone" label="Phone Number" placeholder="(555) 000-0000" type="tel" defaultValue={patientToEdit?.phone || ''} />
              <Input name="email" label="Email Address" placeholder="john@example.com" type="email" defaultValue={patientToEdit?.email || ''} />
              <div className="sm:col-span-2">
                <Input name="address" label="Residential Address" placeholder="123 Main St, City, State" defaultValue={patientToEdit?.address || ''} />
              </div>
            </div>
          </div>

          <div className="h-px bg-gray-100"></div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">Medical Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select name="bloodGroup" label="Blood Group" defaultValue={patientToEdit?.bloodGroup !== 'Unknown' ? patientToEdit?.bloodGroup : ''} options={[
                {label: 'Select Group', value: ''}, {label: 'A+', value: 'A+'}, {label: 'A-', value: 'A-'}, 
                {label: 'B+', value: 'B+'}, {label: 'B-', value: 'B-'}, {label: 'AB+', value: 'AB+'}, 
                {label: 'O+', value: 'O+'}, {label: 'O-', value: 'O-'}
              ]} />
              <div className="sm:col-span-2">
                <Input name="emergencyContact" label="Emergency Contact (Name & Phone)" placeholder="e.g. Jane Doe - (555) 123-4567" defaultValue={patientToEdit?.emergencyContact || ''} />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button variant="outline" type="button" onClick={() => { setIsAddModalOpen(false); setPatientToEdit(null); setFormError(''); }} disabled={isSubmitting}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : patientToEdit ? 'Save Changes' : 'Add Patient'}</Button>
          </div>
        </form>
      </Modal>

      {/* 6. View Profile Modal */}
      <Modal isOpen={!!selectedPatient} onClose={() => setSelectedPatient(null)} title="Patient Profile" maxWidth="xl">
        {selectedPatient && (
          <div className="space-y-6">
            
            {/* Header / Avatar */}
            <div className="flex items-start gap-4 pb-6 border-b border-gray-100">
              <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex flex-col items-center justify-center font-bold text-xl shrink-0">
                {selectedPatient.name.charAt(0)}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">{selectedPatient.name}</h2>
                  <Badge variant={getStatusVariant(selectedPatient.status)}>{selectedPatient.status}</Badge>
                </div>
                <p className="text-gray-500 text-sm mt-1">{selectedPatient.id} • {selectedPatient.gender}, {selectedPatient.age} yrs</p>
                <p className="text-blue-600 text-sm font-medium mt-1">Assigned to {selectedPatient.doctor}</p>
              </div>
            </div>

            {/* Grid details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-gray-100">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Contact Info</p>
                <p className="text-sm text-gray-900">{selectedPatient.phone}</p>
                <p className="text-sm text-gray-900">{selectedPatient.email}</p>
                <p className="text-sm text-gray-900 mt-2">{selectedPatient.address}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Emergency Contact</p>
                <p className="text-sm text-gray-900">{selectedPatient.emergencyContact}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Medical Basics</p>
                <p className="text-sm text-gray-900">Blood Group: <span className="font-semibold text-red-600">{selectedPatient.bloodGroup}</span></p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Appointments</p>
                <p className="text-sm text-gray-900">Last Visit: {selectedPatient.lastVisit}</p>
                <p className="text-sm text-gray-900">Upcoming: {selectedPatient.upcomingVisit}</p>
              </div>
            </div>

            {/* Medical Summary */}
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Medical Summary</p>
              <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-800 leading-relaxed border border-gray-100">
                {selectedPatient.medicalSummary}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setSelectedPatient(null)}>Close</Button>
              <Button variant="secondary">View Full Records</Button>
            </div>
            
          </div>
        )}
      </Modal>

    </div>
  );
}
