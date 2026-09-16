import { useState, useEffect } from 'react';
import { Activity, Plus, Search, FileText, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { fetchApi } from '../lib/api';

interface RadiologyOrder {
  id: string;
  patientId: string;
  doctorId: string;
  orderDate: string;
  status: string;
  notes: string;
  patient?: { firstName: string, lastName: string };
  doctor?: { firstName: string, lastName: string };
  results?: any[];
}

export function Radiology() {
  const [orders, setOrders] = useState<RadiologyOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);

  // Form states
  const [patientId, setPatientId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [notes, setNotes] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [oRes, pRes, dRes] = await Promise.all([
        fetchApi('/radiology-orders'),
        fetchApi('/patients'),
        fetchApi('/doctors')
      ]);
      setOrders(oRes);
      setPatients(pRes);
      setDoctors(dRes);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetchApi('/radiology-orders', {
        method: 'POST',
        body: JSON.stringify({ patientId, doctorId, notes })
      });
      setIsModalOpen(false);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Radiology</h1>
          <p className="text-slate-600">Manage radiology scans and reports</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2">
          <Plus size={18} /> New Scan Order
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-6 text-center text-slate-500">Loading...</div>
            ) : orders.length === 0 ? (
              <div className="p-6 text-center text-slate-500">No orders found.</div>
            ) : (
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Patient</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Doctor</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 text-sm text-slate-900">{new Date(o.orderDate).toLocaleDateString()}</td>
                      <td className="py-3 px-4 text-sm text-slate-900">{o.patient?.firstName} {o.patient?.lastName}</td>
                      <td className="py-3 px-4 text-sm text-slate-900">{o.doctor?.firstName} {o.doctor?.lastName}</td>
                      <td className="py-3 px-4">
                        <Badge variant={o.status === 'Completed' ? 'success' : 'warning'}>{o.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="New Radiology Order">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Patient</label>
            <select className="w-full border border-gray-300 rounded-lg px-3 py-2" value={patientId} onChange={(e) => setPatientId(e.target.value)} required>
              <option value="">Select Patient</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Doctor</label>
            <select className="w-full border border-gray-300 rounded-lg px-3 py-2" value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
              <option value="">Select Doctor</option>
              {doctors.map(d => (
                <option key={d.id} value={d.id}>{d.firstName} {d.lastName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Notes</label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Type of scan, instructions..." />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Order</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
