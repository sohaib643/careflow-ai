import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, AlertTriangle, Clock } from 'lucide-react';
import { fetchApi } from '../lib/api';

interface EmergencyCase {
  id: string;
  patientId: string;
  patient?: { firstName: string; lastName: string };
  doctorId: string;
  doctor?: { firstName: string; lastName: string };
  triagePriority: string;
  chiefComplaint: string;
  status: string;
  createdAt: string;
}

const getPriorityColor = (priority: string) => {
  switch (priority.toLowerCase()) {
    case 'critical': return 'bg-red-100 text-red-800';
    case 'high': return 'bg-orange-100 text-orange-800';
    case 'medium': return 'bg-yellow-100 text-yellow-800';
    case 'low': return 'bg-green-100 text-green-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export const Emergency = () =>() {
  const [cases, setCases] = useState<EmergencyCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCase, setCurrentCase] = useState<Partial<EmergencyCase>>({});

  useEffect(() => {
    loadCases();
  }, []);

  const loadCases = async () => {
    try {
      const data = await fetchApi('/emergency');
      setCases(data);
    } catch (error) {
      console.error('Failed to load emergency cases:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentCase.id) {
        await fetchApi(`/emergency/${currentCase.id}`, {
          method: 'PUT',
          body: JSON.stringify(currentCase),
        });
      } else {
        await fetchApi('/emergency', {
          method: 'POST',
          body: JSON.stringify(currentCase),
        });
      }
      setIsModalOpen(false);
      setCurrentCase({});
      loadCases();
    } catch (error) {
      console.error('Failed to save emergency case:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this case?')) {
      try {
        await fetchApi(`/emergency/${id}`, { method: 'DELETE' });
        loadCases();
      } catch (error) {
        console.error('Failed to delete emergency case:', error);
      }
    }
  };

  const filteredCases = cases.filter(c => 
    c.chiefComplaint.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.patient?.firstName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Emergency Department</h1>
          <p className="text-gray-500">Manage active emergency cases and triage</p>
        </div>
        <button
          onClick={() => {
            setCurrentCase({});
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
        >
          <Plus className="h-5 w-5" />
          New Emergency Case
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search cases..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full md:w-96 border border-gray-300 rounded-lg focus:ring-red-500 focus:border-red-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading cases...</div>
          ) : filteredCases.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No emergency cases found.</div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Patient</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Priority</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Complaint</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Doctor</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Time</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredCases.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">
                        {c.patient ? `${c.patient.firstName} ${c.patient.lastName}` : c.patientId}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full font-medium ${getPriorityColor(c.triagePriority)}`}>
                        {c.triagePriority}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{c.chiefComplaint}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {c.doctor ? `Dr. ${c.doctor.lastName}` : c.doctorId}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 text-xs rounded-full font-medium bg-blue-100 text-blue-800">
                        {c.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {new Date(c.createdAt).toLocaleTimeString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setCurrentCase(c);
                            setIsModalOpen(true);
                          }}
                          className="text-gray-400 hover:text-blue-600"
                        >
                          <Edit2 className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(c.id)}
                          className="text-gray-400 hover:text-red-600"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                {currentCase.id ? 'Edit Emergency Case' : 'New Emergency Case'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">×</button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Patient ID</label>
                  <input
                    type="text"
                    required
                    value={currentCase.patientId || ''}
                    onChange={e => setCurrentCase({...currentCase, patientId: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Doctor ID</label>
                  <input
                    type="text"
                    required
                    value={currentCase.doctorId || ''}
                    onChange={e => setCurrentCase({...currentCase, doctorId: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Triage Priority</label>
                <select
                  required
                  value={currentCase.triagePriority || 'Medium'}
                  onChange={e => setCurrentCase({...currentCase, triagePriority: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-red-500 focus:border-red-500"
                >
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Chief Complaint</label>
                <textarea
                  required
                  rows={3}
                  value={currentCase.chiefComplaint || ''}
                  onChange={e => setCurrentCase({...currentCase, chiefComplaint: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-red-500 focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  required
                  value={currentCase.status || 'Active'}
                  onChange={e => setCurrentCase({...currentCase, status: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-red-500 focus:border-red-500"
                >
                  <option value="Active">Active</option>
                  <option value="Stabilized">Stabilized</option>
                  <option value="Admitted">Admitted</option>
                  <option value="Discharged">Discharged</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Save Case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
