import { useState, useEffect } from 'react';
import { 
  Calendar, CalendarDays, Calendar as CalendarIcon, Clock, 
  CheckCircle, XCircle, Search, Filter, 
  ChevronLeft, ChevronRight, Plus, User, FileText, Activity
} from 'lucide-react';
import { getAppointments, createAppointment, updateAppointment, deleteAppointment, getPatients, getDoctors } from '../lib/api';
import { Card, CardContent } from '../components/ui/Card';
import { Badge, type BadgeVariant } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';

interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientIdTag: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  departmentId: string;
  departmentName: string;
  type: string;
  date: string;
  time: string;
  endTime: string;
  duration: string;
  status: 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';
  notes: string;
  raw?: any;
}

const getStatusVariant = (status: string): BadgeVariant => {
  switch (status) {
    case 'Confirmed': return 'success';
    case 'Pending': return 'warning';
    case 'Completed': return 'info';
    case 'Cancelled': return 'error';
    default: return 'default';
  }
};

const getTypeColor = (type: string): string => {
  switch (type) {
    case 'General Consultation': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Follow-up': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'Dental Checkup': return 'bg-cyan-100 text-cyan-800 border-cyan-200';
    case 'Emergency': return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export function Appointments() {
  const [appointmentsData, setAppointmentsData] = useState<Appointment[]>([]);
  const [patientsList, setPatientsList] = useState<any[]>([]);
  const [doctorsList, setDoctorsList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [apps, pats, docs] = await Promise.all([
        getAppointments(), getPatients(), getDoctors()
      ]);
      setPatientsList(pats);
      setDoctorsList(docs);

      setAppointmentsData(apps.map((d: any) => ({
        id: d.id,
        patientId: d.patientId,
        patientName: d.patient ? `${d.patient.firstName} ${d.patient.lastName}` : 'Unknown',
        patientIdTag: d.patient?.patientId || 'PT-XXX',
        doctorId: d.doctorId,
        doctorName: d.doctor ? `Dr. ${d.doctor.firstName} ${d.doctor.lastName}` : 'Unknown',
        doctorSpecialty: d.doctor?.specialty || 'General',
        departmentId: d.departmentId,
        departmentName: d.department?.name || 'Unknown',
        type: d.appointmentType || 'Consultation',
        date: d.appointmentDate ? d.appointmentDate.split('T')[0] : '', // YYYY-MM-DD
        time: d.startTime || '',
        endTime: d.endTime || '',
        duration: `${d.startTime} - ${d.endTime}`,
        status: d.status || 'Pending',
        notes: d.notes || '',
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
  const [statusFilter, setStatusFilter] = useState('');
  
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  // Filters
  const filteredAppointments = appointmentsData.filter(a => {
    const matchesSearch = a.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          a.doctorName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter ? a.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const openBookForm = () => {
    setFormMode('add');
    setSelectedAppointment(null);
    setIsBookModalOpen(true);
  };

  const openDetails = (app: Appointment) => {
    setSelectedAppointment(app);
    setIsDetailsModalOpen(true);
  };

  const openEditForm = (app: Appointment) => {
    setFormMode('edit');
    setSelectedAppointment(app);
    setIsDetailsModalOpen(false);
    setIsBookModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError('');
    const form = new FormData(e.currentTarget);
    
    // Auto-resolve department from selected doctor
    const docId = form.get('doctorId') as string;
    const selectedDoc = doctorsList.find(d => d.id === docId);
    if (!selectedDoc) {
      setFormError('Invalid Doctor selected.');
      setIsSubmitting(false);
      return;
    }

    const payload = {
      patientId: form.get('patientId'),
      doctorId: docId,
      departmentId: selectedDoc.departmentId,
      appointmentDate: new Date(form.get('appointmentDate') as string).toISOString(),
      startTime: form.get('startTime'),
      endTime: form.get('endTime'),
      appointmentType: form.get('appointmentType'),
      status: form.get('status'),
      notes: form.get('notes') || ''
    };

    try {
      if (formMode === 'edit' && selectedAppointment) {
        await updateAppointment(selectedAppointment.id, payload);
      } else {
        await createAppointment(payload);
      }
      setIsBookModalOpen(false);
      await loadData();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save appointment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const markStatus = async (status: string) => {
    if (!selectedAppointment) return;
    try {
      await updateAppointment(selectedAppointment.id, { ...selectedAppointment.raw, status });
      setIsDetailsModalOpen(false);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    }
  };

  const handleDelete = async () => {
    if (!selectedAppointment) return;
    if (!window.confirm(`Are you sure you want to delete this appointment for ${selectedAppointment.patientName}?`)) return;
    try {
      await deleteAppointment(selectedAppointment.id);
      setIsDetailsModalOpen(false);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete appointment');
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-[1600px] mx-auto space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Appointments</h1>
          <p className="text-sm text-gray-500 mt-1">Manage appointments, schedules, and patient consultations.</p>
        </div>
        <Button onClick={openBookForm}>
          <Plus className="w-4 h-4 mr-2" /> Book Appointment
        </Button>
      </div>

      {/* 2. Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <CalendarDays className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Appointments</p>
              <h3 className="text-2xl font-bold text-gray-900">{appointmentsData.length}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-warning-50 text-warning-600 rounded-lg">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Pending</p>
              <h3 className="text-2xl font-bold text-gray-900">{appointmentsData.filter(a => a.status === 'Pending').length}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Completed</p>
              <h3 className="text-2xl font-bold text-gray-900">{appointmentsData.filter(a => a.status === 'Completed').length}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-red-50 text-red-600 rounded-lg">
              <XCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Cancelled</p>
              <h3 className="text-2xl font-bold text-gray-900">{appointmentsData.filter(a => a.status === 'Cancelled').length}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Search & Filters Toolbar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search by patient or doctor name..." 
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                <Filter className="w-4 h-4" /> Filter:
              </div>
              <select 
                className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 4. Main Content */}
      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading appointments...</div>
        ) : filteredAppointments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="bg-gray-50 text-gray-500 border-b border-gray-200 uppercase text-xs font-semibold">
                <tr>
                  <th className="px-6 py-4">Patient</th>
                  <th className="px-6 py-4">Doctor</th>
                  <th className="px-6 py-4">Service & Date</th>
                  <th className="px-6 py-4">Time</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredAppointments.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                          {app.patientName.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{app.patientName}</p>
                          <p className="text-xs text-gray-500">{app.patientIdTag}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{app.doctorName}</p>
                      <p className="text-xs text-gray-500">{app.doctorSpecialty}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-md text-xs font-medium border ${getTypeColor(app.type)}`}>
                        {app.type}
                      </span>
                      <p className="text-xs text-gray-500 mt-2 flex items-center"><CalendarIcon className="w-3 h-3 mr-1"/> {app.date}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-900 font-medium flex items-center"><Clock className="w-3.5 h-3.5 mr-1.5 text-gray-400"/> {app.time}</p>
                      <p className="text-xs text-gray-500 mt-1">{app.duration}</p>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={getStatusVariant(app.status)}>{app.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="outline" size="sm" onClick={() => openDetails(app)}>
                        Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500">No appointments found.</div>
        )}
      </Card>

      {/* Add / Edit Appointment Modal */}
      <Modal 
        isOpen={isBookModalOpen} 
        onClose={() => setIsBookModalOpen(false)} 
        title={formMode === 'add' ? "Book Appointment" : "Edit Appointment"} 
        maxWidth="2xl"
      >
        <form className="space-y-6" onSubmit={handleSubmit}>
          {formError && <div className="bg-red-50 text-red-700 p-3 rounded-md text-sm">{formError}</div>}
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select name="patientId" label="Patient" defaultValue={formMode === 'edit' && selectedAppointment ? selectedAppointment.patientId : ''} options={[
              {label: 'Select Patient', value: ''}, ...patientsList.map(p => ({label: `${p.firstName} ${p.lastName} (${p.patientId})`, value: p.id}))
            ]} required />
            <Select name="doctorId" label="Doctor" defaultValue={formMode === 'edit' && selectedAppointment ? selectedAppointment.doctorId : ''} options={[
              {label: 'Select Doctor', value: ''}, ...doctorsList.map(d => ({label: `Dr. ${d.firstName} ${d.lastName} (${d.specialty})`, value: d.id}))
            ]} required />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select name="appointmentType" label="Appointment Type" defaultValue={formMode === 'edit' && selectedAppointment ? selectedAppointment.type : ''} options={[
              {label: 'General Consultation', value: 'General Consultation'},
              {label: 'Follow-up', value: 'Follow-up'},
              {label: 'Dental Checkup', value: 'Dental Checkup'},
              {label: 'Emergency', value: 'Emergency'}
            ]} required />
            <Select name="status" label="Status" defaultValue={formMode === 'edit' && selectedAppointment ? selectedAppointment.status : 'Pending'} options={[
              {label: 'Pending', value: 'Pending'},
              {label: 'Confirmed', value: 'Confirmed'},
              {label: 'Completed', value: 'Completed'},
              {label: 'Cancelled', value: 'Cancelled'}
            ]} required />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input name="appointmentDate" label="Date" type="date" defaultValue={formMode === 'edit' && selectedAppointment ? selectedAppointment.date : ''} required />
            <Input name="startTime" label="Start Time" type="time" defaultValue={formMode === 'edit' && selectedAppointment ? selectedAppointment.time : ''} required />
            <Input name="endTime" label="End Time" type="time" defaultValue={formMode === 'edit' && selectedAppointment ? selectedAppointment.endTime : ''} required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes / Reason for Visit</label>
            <textarea 
              name="notes"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none h-24"
              placeholder="Briefly describe the symptoms or reason for visit..."
              defaultValue={formMode === 'edit' && selectedAppointment ? selectedAppointment.notes : ''}
            ></textarea>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button variant="outline" type="button" onClick={() => setIsBookModalOpen(false)} disabled={isSubmitting}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : formMode === 'add' ? 'Confirm Booking' : 'Save Changes'}</Button>
          </div>
        </form>
      </Modal>

      {/* Appointment Details Modal */}
      <Modal isOpen={isDetailsModalOpen} onClose={() => setIsDetailsModalOpen(false)} title="Appointment Details" maxWidth="lg">
        {selectedAppointment && (
          <div className="space-y-6">
            
            <div className="flex justify-between items-start pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{selectedAppointment.patientName}</h2>
                <p className="text-sm text-gray-500 mt-1">Patient ID: {selectedAppointment.patientIdTag}</p>
              </div>
              <Badge variant={getStatusVariant(selectedAppointment.status)}>{selectedAppointment.status}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-6 pb-4 border-b border-gray-100">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center"><User className="w-4 h-4 mr-1"/> Doctor</p>
                <p className="text-sm font-medium text-gray-900">{selectedAppointment.doctorName}</p>
                <p className="text-sm text-gray-500">{selectedAppointment.doctorSpecialty}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center"><Activity className="w-4 h-4 mr-1"/> Service</p>
                <p className="text-sm font-medium text-gray-900">{selectedAppointment.type}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 pb-4 border-b border-gray-100">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center"><CalendarIcon className="w-4 h-4 mr-1"/> Date</p>
                <p className="text-sm font-medium text-gray-900">{selectedAppointment.date}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center"><Clock className="w-4 h-4 mr-1"/> Time</p>
                <p className="text-sm font-medium text-gray-900">{selectedAppointment.time} - {selectedAppointment.endTime}</p>
              </div>
            </div>

            <div className="pb-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center"><FileText className="w-4 h-4 mr-1"/> Notes / Reason</p>
              <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100">
                {selectedAppointment.notes || 'No specific notes provided.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row justify-between gap-3 pt-4 border-t border-gray-100">
              <div className="flex gap-2">
                {selectedAppointment.status === 'Pending' && (
                  <Button variant="outline" className="text-emerald-600 hover:bg-emerald-50 border-emerald-200 hover:border-emerald-300" onClick={() => markStatus('Confirmed')}>
                    <CheckCircle className="w-4 h-4 mr-2" /> Confirm
                  </Button>
                )}
                {selectedAppointment.status === 'Confirmed' && (
                  <Button variant="outline" className="text-emerald-600 hover:bg-emerald-50 border-emerald-200 hover:border-emerald-300" onClick={() => markStatus('Completed')}>
                    <CheckCircle className="w-4 h-4 mr-2" /> Complete
                  </Button>
                )}
                {(selectedAppointment.status === 'Pending' || selectedAppointment.status === 'Confirmed') && (
                  <Button variant="outline" className="text-red-600 hover:bg-red-50 border-red-200 hover:border-red-300" onClick={() => markStatus('Cancelled')}>
                    <XCircle className="w-4 h-4 mr-2" /> Cancel
                  </Button>
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => openEditForm(selectedAppointment)}>Edit</Button>
                <Button variant="primary" className="bg-red-600 hover:bg-red-700" onClick={handleDelete}>Delete</Button>
              </div>
            </div>

          </div>
        )}
      </Modal>

    </div>
  );
}
