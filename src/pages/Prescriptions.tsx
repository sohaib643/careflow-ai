import { useState, useEffect } from 'react';
import { 
  FileSignature, Pill, Activity, Stethoscope, Search, Filter, 
  MoreVertical, Edit, Trash2, Eye, Plus, Download, Printer,
  CheckCircle, Clock, AlertCircle, X, PlusCircle, User
} from 'lucide-react';
import { getPrescriptions, createPrescription, updatePrescription, deletePrescription, getPatients, getDoctors, getDepartments } from '../lib/api';
import { Card, CardContent } from '../components/ui/Card';
import { Badge, type BadgeVariant } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';

// Types
interface Medicine {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  route: string;
  duration: string;
  instructions: string;
}

interface Prescription {
  id: string;
  patientName: string;
  patientId: string;
  patientIdDisplay?: string;
  doctorId: string;
  age: number;
  gender: string;
  bloodGroup: string;
  doctorName: string;
  doctorSpecialty: string;
  department: string;
  date: string;
  validUntil: string;
  status: 'Active' | 'Completed' | 'Expired' | 'Cancelled';
  diagnosis: string;
  notes: string;
  medicines: Medicine[];
}

// Sample Data










const getStatusVariant = (status: string): BadgeVariant => {
  switch (status) {
    case 'Active': return 'success';
    case 'Completed': return 'info';
    case 'Expired': return 'warning';
    case 'Cancelled': return 'error';
    default: return 'default';
  }
};

const getDuration = (start: string, end: string) => {
  const diffTime = Math.abs(new Date(end).getTime() - new Date(start).getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return `${diffDays} Days`;
};

export function Prescriptions() {
  
  const [prescriptionsData, setPrescriptionsData] = useState<Prescription[]>([]);
    const [isLoading, setIsLoading] = useState(true);
  const [patientsList, setPatientsList] = useState<any[]>([]);
  const [doctorsList, setDoctorsList] = useState<any[]>([]);
  
  const loadPrescriptions = async () => {
    setIsLoading(true);
    try {
      const [data, pts, docs] = await Promise.all([
        getPrescriptions(),
        getPatients(),
        getDoctors()
      ]);
      setPatientsList(pts);
      setDoctorsList(docs);
      
      setPrescriptionsData(data.map((d: any) => ({
        id: d.id,
        prescriptionId: d.id,
        patientIdDisplay: d.patient?.patientId || 'PT-XXX',
        patientId: d.patientId,
        patientName: d.patient?.firstName ? d.patient.firstName + ' ' + d.patient.lastName : 'Unknown',
        age: d.patient?.dateOfBirth ? new Date().getFullYear() - new Date(d.patient.dateOfBirth).getFullYear() : 0,
        gender: d.patient?.gender || 'N/A',
        bloodGroup: d.patient?.bloodGroup || 'N/A',
        doctorId: d.doctorId,
        doctorName: d.doctor?.firstName ? 'Dr. ' + d.doctor.firstName + ' ' + d.doctor.lastName : 'Unknown',
        doctorSpecialty: d.doctor?.specialty || 'General',
        department: d.doctor?.department?.name || 'General',
        date: new Date(d.prescriptionDate).toISOString(),
        validUntil: d.validUntil ? new Date(d.validUntil).toISOString() : '',
        status: d.status || 'Active',
        diagnosis: d.diagnosis || '',
        notes: d.notes || '',
        medicines: d.medicines?.map((m: any) => ({
          id: m.id,
          name: m.medicineName,
          dosage: m.dosage,
          frequency: m.frequency,
          route: m.route || '',
          duration: m.duration || '',
          instructions: m.instructions || ''
        })) || []
      })));
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPrescriptions();
  }, []);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');
  
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<Prescription | null>(null);
  
  // Modals state
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const doctorId = formData.get('doctorId') as string;
    
    if (formMeds.length === 0) {
      alert('Please add at least one medicine.');
      return;
    }
    
    const payload = {
      patientId: formData.get('patientId') as string,
      doctorId: doctorId,
      diagnosis: formData.get('diagnosis') as string,
      status: formData.get('status') as string || 'Active',
      prescriptionDate: formData.get('date') ? new Date(formData.get('date') as string).toISOString() : new Date().toISOString(),
      validUntil: formData.get('validUntil') ? new Date(formData.get('validUntil') as string).toISOString() : null,
      notes: formData.get('notes') as string,
      medicines: formMeds.map(m => ({
        medicineName: m.name,
        dosage: m.dosage,
        frequency: m.frequency,
        route: m.route,
        duration: m.duration,
        instructions: m.instructions
      }))
    };
    
    try {
      if (formMode === 'edit' && selectedRecord) {
        await updatePrescription(selectedRecord.id, payload);
      } else {
        await createPrescription(payload);
      }
      setIsFormModalOpen(false);
      loadPrescriptions();
    } catch (err: any) {
      alert('Error: ' + err.message);
    }
  };
  
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this prescription?')) {
      try {
        await deletePrescription(id);
        if (selectedRecord?.id === id) {
          setIsViewModalOpen(false);
          setSelectedRecord(null);
        }
        loadPrescriptions();
      } catch (err: any) {
        alert('Failed to delete prescription.');
      }
    }
  };

  // Form Meds State
  const [formMeds, setFormMeds] = useState<Medicine[]>([]);

  const medCounts: Record<string, number> = {};
  prescriptionsData.forEach(p => p.medicines.forEach(m => {
    medCounts[m.name] = (medCounts[m.name] || 0) + 1;
  }));
  const topMeds = Object.entries(medCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(entry => ({ name: entry[0], count: entry[1], percent: Math.round((entry[1] / prescriptionsData.length) * 100) }));

  // Filters
  const filteredRecords = prescriptionsData.filter(r => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = r.patientName.toLowerCase().includes(term) || 
                          r.id.toLowerCase().includes(term) ||
                          r.doctorName.toLowerCase().includes(term) ||
                          r.medicines.some(m => m.name.toLowerCase().includes(term));
    
    const matchesStatus = statusFilter ? r.status === statusFilter : true;
    const matchesDept = deptFilter ? r.department === deptFilter : true;
    const matchesDoctor = doctorFilter ? r.doctorName === doctorFilter : true;
    
    return matchesSearch && matchesStatus && matchesDept && matchesDoctor;
  });

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setDeptFilter('');
    setDoctorFilter('');
  };

  const handleActionClick = (id: string) => {
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  const openView = (record: Prescription) => {
    setSelectedRecord(record);
    setIsViewModalOpen(true);
    setOpenDropdownId(null);
  };

  const openAddForm = () => {
    setFormMode('add');
    setSelectedRecord(null);
    setFormMeds([]);
    setIsFormModalOpen(true);
  };

  const openEditForm = (record: Prescription) => {
    setFormMode('edit');
    setSelectedRecord(record);
    setFormMeds([...record.medicines]);
    setIsFormModalOpen(true);
    setOpenDropdownId(null);
  };

  const addEmptyMedicine = () => {
    const newMed: Medicine = {
      id: `new-${Date.now()}`,
      name: '',
      dosage: '',
      frequency: '',
      route: 'Oral',
      duration: '',
      instructions: ''
    };
    setFormMeds([...formMeds, newMed]);
  };

  const removeMedicine = (id: string) => {
    setFormMeds(formMeds.filter(m => m.id !== id));
  };

  const updateMedicine = (id: string, field: keyof Medicine, value: string) => {
    setFormMeds(formMeds.map(m => m.id === id ? { ...m, [field]: value } : m));
  };

  return (
    <div className="p-4 sm:p-6 max-w-[1600px] mx-auto space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Prescriptions</h1>
          <p className="text-sm text-gray-500 mt-1">Create, manage, and review patient prescriptions and medications.</p>
        </div>
        <Button onClick={openAddForm}>
          <Plus className="w-4 h-4 mr-2" /> Create Prescription
        </Button>
      </div>

      {/* 2. Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <FileSignature className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Prescriptions</p>
              <h3 className="text-2xl font-bold text-gray-900">4,826</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">This Month</p>
              <h3 className="text-2xl font-bold text-gray-900">486</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Active Prescriptions</p>
              <h3 className="text-2xl font-bold text-gray-900">1,284</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Expiring Soon</p>
              <h3 className="text-2xl font-bold text-gray-900">86</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (Main) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* 3. Search & Filters Toolbar */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col xl:flex-row gap-4 items-start xl:items-center justify-between">
                <div className="relative w-full xl:max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Search by patient, prescription ID, doctor, or medicine..." 
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto items-start sm:items-center overflow-x-auto pb-2 sm:pb-0">
                  <div className="flex items-center gap-2 text-sm text-gray-600 font-medium whitespace-nowrap">
                    <Filter className="w-4 h-4" /> Filters:
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <select 
                      className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white min-w-[120px]"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="">Status</option>
                      <option value="Active">Active</option>
                      <option value="Completed">Completed</option>
                      <option value="Expired">Expired</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                    <select 
                      className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white min-w-[140px]"
                      value={deptFilter}
                      onChange={(e) => setDeptFilter(e.target.value)}
                    >
                      <option value="">Department</option>
                      <option value="Cardiology">Cardiology</option>
                      <option value="Neurology">Neurology</option>
                      <option value="General Medicine">General Medicine</option>
                      <option value="Pediatrics">Pediatrics</option>
                    </select>
                    <select 
                      className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white min-w-[140px]"
                      value={doctorFilter}
                      onChange={(e) => setDoctorFilter(e.target.value)}
                    >
                      <option value="">Doctor</option>
                      <option value="Dr. Emily Carter">Dr. Emily Carter</option>
                      <option value="Dr. Michael Smith">Dr. Michael Smith</option>
                      <option value="Dr. Sarah Wilson">Dr. Sarah Wilson</option>
                      <option value="Dr. Olivia Martinez">Dr. Olivia Martinez</option>
                    </select>
                    <input type="date" className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white" />
                    
                    {(searchTerm || statusFilter || deptFilter || doctorFilter) && (
                      <Button variant="ghost" size="sm" onClick={clearFilters} className="text-gray-500 whitespace-nowrap">
                        Clear
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 4. Prescriptions Table */}
          <Card className="overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-gray-50 text-gray-500 border-b border-gray-200 uppercase text-xs font-semibold">
                  <tr>
                    <th className="px-6 py-4">Prescription</th>
                    <th className="px-6 py-4">Patient</th>
                    <th className="px-6 py-4">Doctor</th>
                    <th className="px-6 py-4">Medicines</th>
                    <th className="px-6 py-4">Date & Duration</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredRecords.map(record => (
                    <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {record.id}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">
                            {record.patientName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{record.patientName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-900">{record.doctorName}</td>
                      <td className="px-6 py-4 text-gray-600">
                         <div className="flex items-center">
                           <Pill className="w-4 h-4 mr-1 text-gray-400" />
                           {record.medicines.length} Medicines
                         </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-900">{new Date(record.date).toLocaleDateString()}</p>
                        <p className="text-xs text-gray-500">{getDuration(record.date, record.validUntil)}</p>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={getStatusVariant(record.status)}>{record.status}</Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center relative">
                          <button 
                            onClick={() => handleActionClick(record.id)}
                            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none"
                          >
                            <MoreVertical className="w-5 h-5" />
                          </button>
                          
                          {openDropdownId === record.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setOpenDropdownId(null)}></div>
                              <div className="absolute right-0 top-10 w-48 bg-white border border-gray-100 rounded-lg shadow-lg z-20 py-1 flex flex-col text-left">
                                <button onClick={() => openView(record)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                                  <Eye className="w-4 h-4 mr-2 text-gray-400" /> View Prescription
                                </button>
                                <button onClick={() => openEditForm(record)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                                  <Edit className="w-4 h-4 mr-2 text-gray-400" /> Edit Prescription
                                </button>
                                <div className="h-px bg-gray-100 my-1"></div>
                                <button onClick={() => { setOpenDropdownId(null); }} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                                  <Printer className="w-4 h-4 mr-2 text-gray-400" /> Print Prescription
                                </button>
                                <button onClick={() => { setOpenDropdownId(null); }} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                                  <Download className="w-4 h-4 mr-2 text-gray-400" /> Download PDF
                                </button>
                                <div className="h-px bg-gray-100 my-1"></div>
                                <button className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center w-full">
                                  <Trash2 className="w-4 h-4 mr-2 text-red-400" /> Delete Prescription
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  
                  {/* 12. Empty State */}
                  {filteredRecords.length === 0 && (
                    <tr>
                      <td colSpan={7}>
                        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <FileSignature className="w-8 h-8 text-gray-400" />
                          </div>
                          <h3 className="text-lg font-medium text-gray-900">No prescriptions found</h3>
                          <p className="text-gray-500 mt-1 max-w-sm">Try adjusting your search or filters to find what you're looking for.</p>
                          <Button variant="outline" className="mt-6" onClick={clearFilters}>Clear all filters</Button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right Column: 11. Medication Summary */}
        <div className="space-y-6">
          <Card className="h-full">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900 flex items-center">
                <Pill className="w-4 h-4 mr-2 text-blue-600" />
                Most Prescribed Medicines
              </h2>
            </div>
            <CardContent className="p-4 space-y-5">
               {topMeds.map((med: any, idx: number) => (
                 <div key={idx}>
                   <div className="flex justify-between text-sm mb-1.5">
                     <span className="font-medium text-gray-900">{med.name}</span>
                     <span className="text-gray-500">{med.count}</span>
                   </div>
                   <div className="w-full bg-gray-100 rounded-full h-2">
                     <div 
                       className="bg-blue-500 h-2 rounded-full" 
                       style={{ width: `${med.percent}%` }}
                     ></div>
                   </div>
                 </div>
               ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 5. View Prescription Details Modal */}
      <Modal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} title="Prescription Details" maxWidth="4xl">
        {selectedRecord && (
          <div className="space-y-6">
            
            <div className="flex justify-between items-start pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedRecord.id}</h2>
                <div className="flex gap-4 mt-2 text-sm text-gray-600">
                   <span className="flex items-center gap-1"><Clock className="w-4 h-4"/> Date: {selectedRecord.date}</span>
                   <span className="flex items-center gap-1 text-gray-400">|</span>
                   <span className="flex items-center gap-1"><AlertCircle className="w-4 h-4"/> Valid Until: {selectedRecord.validUntil}</span>
                </div>
              </div>
              <Badge variant={getStatusVariant(selectedRecord.status)} className="text-sm px-3 py-1">{selectedRecord.status}</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4 border-b border-gray-100">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center">
                  <User className="w-4 h-4 mr-1" /> Patient Information
                </h3>
                <p className="font-semibold text-gray-900 text-lg mb-1">{selectedRecord.patientName}</p>
                <p className="text-sm text-gray-600 mb-2">Patient ID: {selectedRecord.patientId || selectedRecord.patientId}</p>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <span className="text-gray-500 text-xs">Age</span>
                    <p className="font-medium text-gray-900">{selectedRecord.age}</p>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs">Gender</span>
                    <p className="font-medium text-gray-900">{selectedRecord.gender}</p>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs">Blood</span>
                    <p className="font-medium text-red-600">{selectedRecord.bloodGroup}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center">
                  <Stethoscope className="w-4 h-4 mr-1" /> Doctor Information
                </h3>
                <p className="font-semibold text-gray-900 text-lg mb-1">{selectedRecord.doctorName}</p>
                <p className="text-sm text-gray-600 mb-2">{selectedRecord.doctorSpecialty}</p>
                <p className="text-sm font-medium text-gray-700 bg-white border border-gray-200 px-2 py-1 rounded inline-block">
                  {selectedRecord.department}
                </p>
              </div>
            </div>

            <div>
              <div className="mb-4">
                 <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Diagnosis</p>
                 <p className="text-sm font-medium text-gray-900">{selectedRecord.diagnosis}</p>
              </div>
              <div className="mb-4">
                 <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Additional Notes</p>
                 <p className="text-sm text-gray-700">{selectedRecord.notes || 'No additional notes provided.'}</p>
              </div>
            </div>

            {/* 6. Medicine List */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider border-b border-gray-100 pb-2">Prescribed Medicines</h3>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left whitespace-nowrap">
                    <thead className="bg-gray-50 text-gray-500 border-b border-gray-200 uppercase text-xs font-semibold">
                      <tr>
                        <th className="px-4 py-3">Medicine</th>
                        <th className="px-4 py-3">Dosage</th>
                        <th className="px-4 py-3">Frequency</th>
                        <th className="px-4 py-3">Route</th>
                        <th className="px-4 py-3">Duration</th>
                        <th className="px-4 py-3">Instructions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {selectedRecord.medicines.map(med => (
                        <tr key={med.id}>
                          <td className="px-4 py-3 font-semibold text-gray-900">{med.name}</td>
                          <td className="px-4 py-3 text-gray-700">{med.dosage}</td>
                          <td className="px-4 py-3 text-gray-700">{med.frequency}</td>
                          <td className="px-4 py-3 text-gray-700">{med.route}</td>
                          <td className="px-4 py-3 text-gray-700">{med.duration}</td>
                          <td className="px-4 py-3 text-gray-500">{med.instructions}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-gray-100">
              <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>Close</Button>
              <Button variant="secondary" onClick={() => setIsViewModalOpen(false)}><Printer className="w-4 h-4 mr-2" /> Print</Button>
              <Button variant="primary" onClick={() => { setIsViewModalOpen(false); openEditForm(selectedRecord); }}>Edit Prescription</Button>
            </div>
            
          </div>
        )}
      </Modal>

      {/* 7. Create / Edit Prescription Modal */}
      <Modal 
        isOpen={isFormModalOpen} 
        onClose={() => setIsFormModalOpen(false)} 
        title={formMode === 'add' ? "Create Prescription" : "Edit Prescription"} 
        maxWidth="4xl"
      >
        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setIsFormModalOpen(false); }}>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Patient" defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.patientName : ''} options={[
              {label: 'Select Patient', value: ''}, {label: 'Sarah Johnson (PT-1029)', value: 'Sarah Johnson'}, 
              {label: 'Michael Brown (PT-1030)', value: 'Michael Brown'}, {label: 'Emily Davis (PT-1031)', value: 'Emily Davis'}
            ]} required />
            <Select label="Doctor" defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.doctorName : ''} options={[
              {label: 'Select Doctor', value: ''}, {label: 'Dr. Emily Carter', value: 'Dr. Emily Carter'}, 
              {label: 'Dr. Michael Smith', value: 'Dr. Michael Smith'}, {label: 'Dr. Sarah Wilson', value: 'Dr. Sarah Wilson'}
            ]} required />
            <Input label="Diagnosis" placeholder="e.g. Migraine" defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.diagnosis : ''} required />
            <Input label="Prescription Date" type="date" defaultValue={formMode === 'edit' && selectedRecord ? '2026-08-24' : ''} required />
          </div>

          <div className="pt-4 border-t border-gray-100">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Medicines</h3>
              <Button type="button" variant="secondary" size="sm" onClick={addEmptyMedicine}>
                <PlusCircle className="w-4 h-4 mr-1" /> Add Medicine
              </Button>
            </div>

            {formMeds.length > 0 ? (
              <div className="space-y-4">
                {formMeds.map((med) => (
                  <div key={med.id} className="p-4 bg-gray-50 border border-gray-200 rounded-lg relative group">
                    <button 
                      type="button"
                      onClick={() => removeMedicine(med.id)}
                      className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      <Input label="Medicine Name" placeholder="e.g. Amoxicillin" value={med.name} onChange={e => updateMedicine(med.id, 'name', e.target.value)} required />
                      <Input label="Dosage" placeholder="e.g. 500 mg" value={med.dosage} onChange={e => updateMedicine(med.id, 'dosage', e.target.value)} required />
                      <Select label="Frequency" value={med.frequency} onChange={e => updateMedicine(med.id, 'frequency', e.target.value)} options={[
                        {label: 'Select', value: ''}, {label: 'Once daily', value: 'Once daily'}, {label: 'Twice daily', value: 'Twice daily'},
                        {label: '3 times daily', value: '3 times daily'}, {label: 'As needed', value: 'As needed'}
                      ]} required />
                      <Select label="Route" value={med.route} onChange={e => updateMedicine(med.id, 'route', e.target.value)} options={[
                        {label: 'Oral', value: 'Oral'}, {label: 'Topical', value: 'Topical'}, {label: 'Injection', value: 'Injection'}
                      ]} required />
                      <Input label="Duration" placeholder="e.g. 7 days" value={med.duration} onChange={e => updateMedicine(med.id, 'duration', e.target.value)} required />
                      <Input label="Instructions" placeholder="e.g. After meals" value={med.instructions} onChange={e => updateMedicine(med.id, 'instructions', e.target.value)} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center bg-gray-50 border border-dashed border-gray-300 rounded-lg">
                <Pill className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No medicines added yet.</p>
                <Button type="button" variant="outline" size="sm" className="mt-3" onClick={addEmptyMedicine}>
                  <Plus className="w-4 h-4 mr-1" /> Add First Medicine
                </Button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Additional Notes (Optional)</label>
            <textarea
                  name="notes"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                  rows={3}
                  placeholder="Enter any additional instructions or notes..."
                  defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.notes : ''}
                ></textarea>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button variant="outline" type="button" onClick={() => setIsFormModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={formMeds.length === 0}>
              {formMode === 'add' ? 'Create Prescription' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
