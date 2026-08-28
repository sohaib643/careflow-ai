import { useState, useEffect } from 'react';
import { 
  FileText, ClipboardList, Activity, Stethoscope, Search, Filter, 
  MoreVertical, Edit, Trash2, Eye, Plus, Download,
  Heart, Thermometer, Droplets, Scale, File as FileIcon, Clock, User
} from 'lucide-react';
import { getMedicalRecords, createMedicalRecord, updateMedicalRecord, deleteMedicalRecord, getPatients, getDoctors, getDepartments } from '../lib/api';
import { Card, CardContent } from '../components/ui/Card';
import { Badge, type BadgeVariant } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';

// Types
interface VitalSigns {
  bloodPressure: string;
  heartRate: string;
  temperature: string;
  oxygen: string;
  weight: string;
}

interface PatientHistoryItem {
  id: string;
  date: string;
  title: string;
  type: string;
  description: string;
}

interface Document {
  id: string;
  name: string;
  date: string;
  type: string;
}

interface MedicalRecord {
  id: string;
  patientName: string;
  patientId: string;
  age: number;
  gender: string;
  bloodGroup: string;
  recordType: string;
  diagnosis: string;
  symptoms: string[];
  doctorName: string;
  doctorId: string;
  departmentId: string;
  patientIdDisplay?: string;
  department: string;
  date: string;
  status: 'Completed' | 'Pending' | 'Reviewed';
  clinicalNotes: string;
  vitals: VitalSigns;
  history: PatientHistoryItem[];
  documents: Document[];
}

// Sample Data








const getStatusVariant = (status: string): BadgeVariant => {
  switch (status) {
    case 'Completed': return 'success';
    case 'Pending': return 'warning';
    case 'Reviewed': return 'info';
    default: return 'default';
  }
};

const getRecordTypeBadge = (type: string) => {
  switch (type) {
    case 'Consultation': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Diagnosis': return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'Prescription': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Lab Report': return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Imaging': return 'bg-cyan-100 text-cyan-800 border-cyan-200';
    case 'Procedure': return 'bg-rose-100 text-rose-800 border-rose-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export function MedicalRecords() {
  
  const [recordsData, setRecordsData] = useState<MedicalRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [patientsList, setPatientsList] = useState<any[]>([]);
  const [doctorsList, setDoctorsList] = useState<any[]>([]);
  const [departmentsList, setDepartmentsList] = useState<any[]>([]);
  
  const loadMedicalRecords = async () => {
    setIsLoading(true);
    try {
      const [data, pts, docs, depts] = await Promise.all([
        getMedicalRecords(),
        getPatients(),
        getDoctors(),
        getDepartments()
      ]);
      setPatientsList(pts);
      setDoctorsList(docs);
      setDepartmentsList(depts);
      
      setRecordsData(data.map((d: any) => {
        let parsedVitals = null;
        if (d.vitals) {
           try { parsedVitals = typeof d.vitals === 'string' ? JSON.parse(d.vitals) : d.vitals; } catch(e){}
        }
        return {
          id: d.id,
          patientId: d.patient?.id || '',
          patientIdDisplay: d.patient?.patientId || 'PT-XXX',
          patientName: d.patient?.firstName ? d.patient.firstName + ' ' + d.patient.lastName : 'Unknown',
          age: d.patient?.dateOfBirth ? new Date().getFullYear() - new Date(d.patient.dateOfBirth).getFullYear() : 0,
          gender: d.patient?.gender || 'N/A',
          bloodGroup: d.patient?.bloodGroup || 'N/A',
          doctorId: d.doctor?.id || '',
          doctorName: d.doctor?.firstName ? 'Dr. ' + d.doctor.firstName + ' ' + d.doctor.lastName : 'Unknown',
          departmentId: d.departmentId || '',
          department: d.department?.name || 'Unknown',
          date: new Date(d.createdAt).toISOString(),
          recordType: d.recordType || 'General',
          diagnosis: d.diagnosis || '',
          symptoms: d.symptoms ? d.symptoms.split(',') : [],
          status: 'Completed',
          clinicalNotes: d.clinicalNotes || '',
          vitals: parsedVitals || { bloodPressure: '', heartRate: '', temperature: '', oxygen: '', weight: '' },
          history: [],
          documents: []
        };
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadMedicalRecords(); }, []);

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');
  
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);
  
  // Modals state
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');
  
  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const doctorId = formData.get('doctorId') as string;
    const docObj = doctorsList.find(d => d.id === doctorId);
    
    const vitals = {
      bloodPressure: formData.get('vitals.bloodPressure') || '',
      heartRate: formData.get('vitals.heartRate') || '',
      temperature: formData.get('vitals.temperature') || '',
      oxygen: formData.get('vitals.oxygen') || '',
      weight: formData.get('vitals.weight') || ''
    };
    
    const payload = {
      patientId: formData.get('patientId') as string,
      doctorId: doctorId,
      departmentId: formData.get('departmentId') as string || docObj?.departmentId || (departmentsList.length > 0 ? departmentsList[0].id : null),
      recordType: formData.get('recordType') as string,
      diagnosis: formData.get('diagnosis') as string,
      symptoms: formData.get('symptoms') as string,
      clinicalNotes: formData.get('clinicalNotes') as string,
      vitals: JSON.stringify(vitals)
    };
    
    try {
      if (formMode === 'edit' && selectedRecord) {
        await updateMedicalRecord(selectedRecord.id, payload);
      } else {
        await createMedicalRecord(payload);
      }
      setIsFormModalOpen(false);
      loadMedicalRecords();
    } catch (err: any) {
      alert('Error: ' + err.message);
    }
  };
  
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this medical record?')) {
      try {
        await deleteMedicalRecord(id);
        if (selectedRecord?.id === id) {
          setIsViewModalOpen(false);
          setSelectedRecord(null);
        }
        loadMedicalRecords();
      } catch (err: any) {
        alert('Failed to delete medical record.');
      }
    }
  };

  // Filters
  const filteredRecords = recordsData.filter(r => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = r.patientName.toLowerCase().includes(term) || 
                          r.patientId.toLowerCase().includes(term) ||
                          r.diagnosis.toLowerCase().includes(term) ||
                          r.doctorName.toLowerCase().includes(term);
    
    const matchesType = typeFilter ? r.recordType === typeFilter : true;
    const matchesDept = deptFilter ? r.department === deptFilter : true;
    const matchesDoctor = doctorFilter ? r.doctorName === doctorFilter : true;
    
    return matchesSearch && matchesType && matchesDept && matchesDoctor;
  });

  const clearFilters = () => {
    setSearchTerm('');
    setTypeFilter('');
    setDeptFilter('');
    setDoctorFilter('');
  };

  const handleActionClick = (id: string) => {
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  const openView = (record: MedicalRecord) => {
    setSelectedRecord(record);
    setIsViewModalOpen(true);
    setOpenDropdownId(null);
  };

  const openAddForm = () => {
    setFormMode('add');
    setSelectedRecord(null);
    setIsFormModalOpen(true);
  };

  const openEditForm = (record: MedicalRecord) => {
    setFormMode('edit');
    setSelectedRecord(record);
    setIsFormModalOpen(true);
    setOpenDropdownId(null);
  };

  return (
    <div className="p-4 sm:p-6 max-w-[1600px] mx-auto space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Medical Records</h1>
          <p className="text-sm text-gray-500 mt-1">Access and manage patient medical histories, diagnoses, reports, and clinical records.</p>
        </div>
        <Button onClick={openAddForm}>
          <Plus className="w-4 h-4 mr-2" /> Add Medical Record
        </Button>
      </div>

      {/* 2. Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <ClipboardList className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Records</p>
              <h3 className="text-2xl font-bold text-gray-900">8,426</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Recent Records</p>
              <h3 className="text-2xl font-bold text-gray-900">342</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Lab Reports</p>
              <h3 className="text-2xl font-bold text-gray-900">1,284</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Medical Documents</p>
              <h3 className="text-2xl font-bold text-gray-900">2,916</h3>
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
                placeholder="Search by patient name, patient ID, diagnosis, or doctor..." 
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto items-start sm:items-center overflow-x-auto pb-2 sm:pb-0">
              <div className="flex items-center gap-2 text-sm text-gray-600 font-medium whitespace-nowrap">
                <Filter className="w-4 h-4" /> Filters:
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <select 
                  className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white min-w-[140px]"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="">Record Type</option>
                  <option value="Consultation">Consultation</option>
                  <option value="Diagnosis">Diagnosis</option>
                  <option value="Prescription">Prescription</option>
                  <option value="Lab Report">Lab Report</option>
                  <option value="Imaging">Imaging</option>
                  <option value="Procedure">Procedure</option>
                  <option value="Medical Note">Medical Note</option>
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
                  <option value="Orthopedics">Orthopedics</option>
                  <option value="Dermatology">Dermatology</option>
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
                  <option value="Dr. David Brown">Dr. David Brown</option>
                  <option value="Dr. Olivia Martinez">Dr. Olivia Martinez</option>
                </select>
                <input type="date" className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white" />
                
                {(searchTerm || typeFilter || deptFilter || doctorFilter) && (
                  <Button variant="ghost" size="sm" onClick={clearFilters} className="text-gray-500 whitespace-nowrap">
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 4. Medical Records Table */}
      <Card className="overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-500 border-b border-gray-200 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Patient</th>
                <th className="px-6 py-4">Record ID</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Diagnosis</th>
                <th className="px-6 py-4">Doctor & Dept</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredRecords.map(record => (
                <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">
                        {record.patientName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{record.patientName}</p>
                        <p className="text-xs text-gray-500">{record.patientIdDisplay || record.patientId}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600 font-medium">{record.id}</td>
                  <td className="px-6 py-4">
                     <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getRecordTypeBadge(record.recordType)}`}>
                        {record.recordType}
                     </span>
                  </td>
                  <td className="px-6 py-4 text-gray-900 font-medium">{record.diagnosis}</td>
                  <td className="px-6 py-4">
                    <p className="text-gray-900">{record.doctorName}</p>
                    <p className="text-xs text-gray-500">{record.department}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{new Date(record.date).toLocaleDateString()}</td>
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
                              <Eye className="w-4 h-4 mr-2 text-gray-400" /> View Record
                            </button>
                            <button onClick={() => openEditForm(record)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                              <Edit className="w-4 h-4 mr-2 text-gray-400" /> Edit Record
                            </button>
                            <div className="h-px bg-gray-100 my-1"></div>
                            <button onClick={() => { setOpenDropdownId(null); }} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center w-full">
                              <Download className="w-4 h-4 mr-2 text-gray-400" /> Download Record
                            </button>
                            <button className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center w-full">
                              <Trash2 className="w-4 h-4 mr-2 text-red-400" /> Delete Record
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              
              {/* 10. Empty State */}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <ClipboardList className="w-8 h-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900">No medical records found</h3>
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

      {/* 5. View Record Details Modal */}
      <Modal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} title="Medical Record Details" maxWidth="4xl">
        {selectedRecord && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full max-h-[80vh] overflow-y-auto pr-2">
            
            {/* Left Column: Details & Notes */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Patient Info */}
              <div className="bg-gray-50 rounded-xl p-5 border border-gray-100 flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xl shrink-0">
                    {selectedRecord.patientName.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{selectedRecord.patientName}</h2>
                    <p className="text-sm text-gray-500 mt-0.5">ID: {selectedRecord.patientIdDisplay || selectedRecord.patientId}</p>
                    <div className="flex gap-4 mt-2 text-sm text-gray-600">
                       <span className="flex items-center gap-1"><User className="w-3.5 h-3.5"/> {selectedRecord.age} yrs ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¢ {selectedRecord.gender}</span>
                       <span className="flex items-center gap-1"><Droplets className="w-3.5 h-3.5 text-red-500"/> Blood: {selectedRecord.bloodGroup}</span>
                    </div>
                  </div>
                </div>
                <Badge variant={getStatusVariant(selectedRecord.status)}>{selectedRecord.status}</Badge>
              </div>

              {/* Clinical Information */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider border-b border-gray-100 pb-2">Clinical Information</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Record Type</p>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getRecordTypeBadge(selectedRecord.recordType)}`}>
                        {selectedRecord.recordType}
                     </span>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Diagnosis</p>
                    <p className="text-sm font-medium text-gray-900">{selectedRecord.diagnosis}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Doctor</p>
                    <p className="text-sm font-medium text-gray-900">{selectedRecord.doctorName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Date</p>
                    <p className="text-sm font-medium text-gray-900">{selectedRecord.date}</p>
                  </div>
                </div>
                
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-2">Symptoms</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedRecord.symptoms.map(sym => (
                      <span key={sym} className="px-2.5 py-1 bg-gray-100 border border-gray-200 rounded-md text-xs font-medium text-gray-700">{sym}</span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-500 mb-2">Clinical Notes</p>
                  <div className="bg-yellow-50/50 p-4 rounded-lg border border-yellow-100 text-sm text-gray-800 leading-relaxed font-serif">
                    {selectedRecord.clinicalNotes}
                  </div>
                </div>
              </div>

              {/* Vital Signs */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider border-b border-gray-100 pb-2">Vital Signs</h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div className="p-3 bg-white border border-gray-100 rounded-lg shadow-sm text-center">
                    <Heart className="w-4 h-4 text-red-500 mx-auto mb-1" />
                    <p className="text-[10px] text-gray-500 uppercase">Heart Rate</p>
                    <p className="text-sm font-bold text-gray-900">{selectedRecord.vitals.heartRate}</p>
                  </div>
                  <div className="p-3 bg-white border border-gray-100 rounded-lg shadow-sm text-center">
                    <Activity className="w-4 h-4 text-blue-500 mx-auto mb-1" />
                    <p className="text-[10px] text-gray-500 uppercase">BP</p>
                    <p className="text-sm font-bold text-gray-900">{selectedRecord.vitals.bloodPressure}</p>
                  </div>
                  <div className="p-3 bg-white border border-gray-100 rounded-lg shadow-sm text-center">
                    <Thermometer className="w-4 h-4 text-amber-500 mx-auto mb-1" />
                    <p className="text-[10px] text-gray-500 uppercase">Temp</p>
                    <p className="text-sm font-bold text-gray-900">{selectedRecord.vitals.temperature}</p>
                  </div>
                  <div className="p-3 bg-white border border-gray-100 rounded-lg shadow-sm text-center">
                    <Droplets className="w-4 h-4 text-cyan-500 mx-auto mb-1" />
                    <p className="text-[10px] text-gray-500 uppercase">Oxygen</p>
                    <p className="text-sm font-bold text-gray-900">{selectedRecord.vitals.oxygen}</p>
                  </div>
                  <div className="p-3 bg-white border border-gray-100 rounded-lg shadow-sm text-center">
                    <Scale className="w-4 h-4 text-emerald-500 mx-auto mb-1" />
                    <p className="text-[10px] text-gray-500 uppercase">Weight</p>
                    <p className="text-sm font-bold text-gray-900">{selectedRecord.vitals.weight}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: History & Documents */}
            <div className="space-y-6">
              
              {/* 8. Patient Medical History Timeline */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-4 uppercase tracking-wider border-b border-gray-100 pb-2">Medical History</h3>
                <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2.5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent ml-2">
                   {selectedRecord.history.map(item => (
                     <div key={item.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active pl-8">
                       <div className="flex items-center justify-center w-6 h-6 rounded-full border border-white bg-blue-100 text-blue-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 absolute -left-3">
                         <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                       </div>
                       <div className="w-full bg-white border border-gray-100 p-3 rounded-lg shadow-sm">
                         <div className="flex justify-between items-center mb-1">
                           <span className="font-semibold text-sm text-gray-900">{item.title}</span>
                           <span className="text-xs font-medium text-gray-500">{item.date}</span>
                         </div>
                         <div className="mb-1">
                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border ${getRecordTypeBadge(item.type)}`}>
                              {item.type}
                            </span>
                         </div>
                         <p className="text-xs text-gray-600 mt-1">{item.description}</p>
                       </div>
                     </div>
                   ))}
                </div>
              </div>

              {/* 9. Medical Documents */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider border-b border-gray-100 pb-2">Recent Documents</h3>
                {selectedRecord.documents.length > 0 ? (
                  <div className="space-y-3">
                    {selectedRecord.documents.map(doc => (
                      <div key={doc.id} className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-lg hover:shadow-sm transition-shadow">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-500">
                             <FileIcon className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 truncate max-w-[140px]">{doc.name}</p>
                            <p className="text-[10px] text-gray-500 flex items-center mt-0.5"><Clock className="w-3 h-3 mr-1"/> {doc.date}</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="px-2 h-8 text-blue-600">View</Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center bg-gray-50 rounded-lg border border-gray-100">
                    <FileIcon className="w-6 h-6 text-gray-300 mx-auto mb-2" />
                    <p className="text-xs text-gray-500">No documents attached to this record.</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        )}
      </Modal>

      {/* 6. Add / Edit Medical Record Modal */}
      <Modal 
        isOpen={isFormModalOpen} 
        onClose={() => setIsFormModalOpen(false)} 
        title={formMode === 'add' ? "Add Medical Record" : "Edit Medical Record"} 
        maxWidth="3xl"
      >
        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setIsFormModalOpen(false); }}>
          
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider border-b border-gray-100 pb-2">Record Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Select label="Patient" defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.patientName : ''} options={[
                {label: 'Select Patient', value: ''}, {label: 'Sarah Johnson (PT-1029)', value: 'Sarah Johnson'}, 
                {label: 'Michael Brown (PT-1030)', value: 'Michael Brown'}, {label: 'Emily Davis (PT-1031)', value: 'Emily Davis'}
              ]} required />
              <Select label="Record Type" defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.recordType : ''} options={[
                {label: 'Select Type', value: ''}, {label: 'Consultation', value: 'Consultation'}, 
                {label: 'Diagnosis', value: 'Diagnosis'}, {label: 'Prescription', value: 'Prescription'},
                {label: 'Lab Report', value: 'Lab Report'}, {label: 'Imaging', value: 'Imaging'},
                {label: 'Procedure', value: 'Procedure'}, {label: 'Medical Note', value: 'Medical Note'}
              ]} required />
              <Input name="date" label="Date" type="date" defaultValue={formMode === 'edit' && selectedRecord ? new Date(selectedRecord.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]} />
              <Select label="Doctor" defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.doctorName : ''} options={[
                {label: 'Select Doctor', value: ''}, {label: 'Dr. Emily Carter', value: 'Dr. Emily Carter'}, 
                {label: 'Dr. Michael Smith', value: 'Dr. Michael Smith'}, {label: 'Dr. Sarah Wilson', value: 'Dr. Sarah Wilson'}
              ]} required />
              <Select label="Department" defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.department : ''} options={[
                {label: 'Select Department', value: ''}, {label: 'Cardiology', value: 'Cardiology'}, 
                {label: 'Neurology', value: 'Neurology'}, {label: 'General Medicine', value: 'General Medicine'}
              ]} required />
              <Select label="Status" defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.status : 'Completed'} options={[
                {label: 'Completed', value: 'Completed'}, {label: 'Pending', value: 'Pending'}, {label: 'Reviewed', value: 'Reviewed'}
              ]} required />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider border-b border-gray-100 pb-2">Clinical Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <Input name="diagnosis" label="Diagnosis" placeholder="e.g. Hypertension" defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.diagnosis : ''} required />
               <Input name="symptoms" label="Symptoms" placeholder="e.g. Headache, Nausea (comma separated)" defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.symptoms.join(', ') : ''} />
               <div className="sm:col-span-2">
                 <label className="block text-sm font-medium text-gray-700 mb-1.5">Clinical Notes</label>
                 <textarea
                  name="clinicalNotes"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                  rows={4}
                  placeholder="Enter detailed clinical notes and observations..."
                  defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.clinicalNotes : ''}
                ></textarea>
               </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider border-b border-gray-100 pb-2">Vital Signs</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <Input name="vitals.bloodPressure" label="Blood Pressure" placeholder="120/80 mmHg" defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.vitals.bloodPressure : ''} />
              <Input name="vitals.heartRate" label="Heart Rate" placeholder="72 bpm" defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.vitals.heartRate : ''} />
              <Input label="Temperature" placeholder="98.6 ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â°F" defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.vitals.temperature : ''} />
              <Input name="vitals.oxygen" label="Oxygen" placeholder="98%" defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.vitals.oxygen : ''} />
              <Input name="vitals.weight" label="Weight" placeholder="70 kg" defaultValue={formMode === 'edit' && selectedRecord ? selectedRecord.vitals.weight : ''} />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button variant="outline" type="button" onClick={() => setIsFormModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit">{formMode === 'add' ? 'Save Record' : 'Update Record'}</Button>
          </div>
        </form>
      </Modal>

    </div>
  );
}

