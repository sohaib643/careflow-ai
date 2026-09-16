import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Clipboard, Activity } from 'lucide-react';
import { fetchApi } from '../lib/api';

interface NursingNote {
  id: string;
  patientId: string;
  patient?: { firstName: string; lastName: string };
  nurseId: string;
  nurse?: { firstName: string; lastName: string };
  noteType: string;
  content: string;
  vitals: any;
  createdAt: string;
}

export const Nursing = () =>() {
  const [notes, setNotes] = useState<NursingNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentNote, setCurrentNote] = useState<Partial<NursingNote>>({});

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const data = await fetchApi('/nursing');
      setNotes(data);
    } catch (error) {
      console.error('Failed to load nursing notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentNote.id) {
        await fetchApi(`/nursing/${currentNote.id}`, {
          method: 'PUT',
          body: JSON.stringify(currentNote),
        });
      } else {
        await fetchApi('/nursing', {
          method: 'POST',
          body: JSON.stringify(currentNote),
        });
      }
      setIsModalOpen(false);
      setCurrentNote({});
      loadNotes();
    } catch (error) {
      console.error('Failed to save nursing note:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await fetchApi(`/nursing/${id}`, { method: 'DELETE' });
        loadNotes();
      } catch (error) {
        console.error('Failed to delete nursing note:', error);
      }
    }
  };

  const filteredNotes = notes.filter(n => 
    n.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    n.patient?.firstName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Nursing Station</h1>
          <p className="text-gray-500">Manage nursing notes and patient observations</p>
        </div>
        <button
          onClick={() => {
            setCurrentNote({ vitals: { temp: '', bp: '', hr: '' } });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700"
        >
          <Plus className="h-5 w-5" />
          New Note
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full md:w-96 border border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading notes...</div>
          ) : filteredNotes.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No nursing notes found.</div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Patient</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Content</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Nurse</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredNotes.map((n) => (
                  <tr key={n.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">
                        {n.patient ? `${n.patient.firstName} ${n.patient.lastName}` : n.patientId}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 text-xs rounded-full font-medium bg-teal-100 text-teal-800">
                        {n.noteType}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">{n.content}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {n.nurse ? `${n.nurse.firstName} ${n.nurse.lastName}` : n.nurseId}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setCurrentNote(n);
                            setIsModalOpen(true);
                          }}
                          className="text-gray-400 hover:text-blue-600"
                        >
                          <Edit2 className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(n.id)}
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
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Clipboard className="h-5 w-5 text-teal-500" />
                {currentNote.id ? 'Edit Nursing Note' : 'New Nursing Note'}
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
                    value={currentNote.patientId || ''}
                    onChange={e => setCurrentNote({...currentNote, patientId: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nurse ID</label>
                  <input
                    type="text"
                    required
                    value={currentNote.nurseId || ''}
                    onChange={e => setCurrentNote({...currentNote, nurseId: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Note Type</label>
                <select
                  required
                  value={currentNote.noteType || 'General'}
                  onChange={e => setCurrentNote({...currentNote, noteType: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-teal-500 focus:border-teal-500"
                >
                  <option value="General">General Observation</option>
                  <option value="Assessment">Assessment</option>
                  <option value="Medication">Medication Administration</option>
                  <option value="Procedure">Procedure Note</option>
                  <option value="Discharge">Discharge Planning</option>
                </select>
              </div>

              <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <div className="flex items-center gap-2 mb-3">
                  <Activity className="h-4 w-4 text-gray-500" />
                  <h3 className="text-sm font-medium text-gray-700">Vitals (Optional)</h3>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Temp (°C)</label>
                    <input
                      type="text"
                      value={currentNote.vitals?.temp || ''}
                      onChange={e => setCurrentNote({...currentNote, vitals: {...currentNote.vitals, temp: e.target.value}})}
                      className="w-full border border-gray-300 rounded p-1 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">BP (mmHg)</label>
                    <input
                      type="text"
                      value={currentNote.vitals?.bp || ''}
                      onChange={e => setCurrentNote({...currentNote, vitals: {...currentNote.vitals, bp: e.target.value}})}
                      className="w-full border border-gray-300 rounded p-1 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Heart Rate</label>
                    <input
                      type="text"
                      value={currentNote.vitals?.hr || ''}
                      onChange={e => setCurrentNote({...currentNote, vitals: {...currentNote.vitals, hr: e.target.value}})}
                      className="w-full border border-gray-300 rounded p-1 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                <textarea
                  required
                  rows={5}
                  value={currentNote.content || ''}
                  onChange={e => setCurrentNote({...currentNote, content: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-teal-500 focus:border-teal-500"
                />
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
                  className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
                >
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
