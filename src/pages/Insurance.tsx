import React, { useState, useEffect } from 'react';
import { fetchApi } from '../lib/api';
import { Plus, Edit, Trash, Shield } from 'lucide-react';

interface Patient {
  firstName: string;
  lastName: string;
  patientId: string;
}

interface Insurance {
  id: string;
  patient: Patient;
  provider: string;
  policyNumber: string;
  groupNumber?: string;
  coverage: number;
  validUntil?: string;
  status: string;
}

export const Insurance = () =>() {
  const [insurances, setInsurances] = useState<Insurance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInsurances();
  }, []);

  const loadInsurances = async () => {
    try {
      const data = await fetchApi('/insurance');
      setInsurances(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2"><Shield /> Patient Insurance</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-md flex items-center gap-2 hover:bg-blue-700">
          <Plus size={20} /> Add Insurance
        </button>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Provider</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Policy Number</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valid Until</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {insurances.map((ins) => (
                <tr key={ins.id}>
                  <td className="px-6 py-4 whitespace-nowrap">{ins.patient.firstName} {ins.patient.lastName} ({ins.patient.patientId})</td>
                  <td className="px-6 py-4 whitespace-nowrap">{ins.provider}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{ins.policyNumber}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{ins.validUntil ? new Date(ins.validUntil).toLocaleDateString() : 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800`}>
                      {ins.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-indigo-600 hover:text-indigo-900 mr-3"><Edit size={16} /></button>
                    <button className="text-red-600 hover:text-red-900"><Trash size={16} /></button>
                  </td>
                </tr>
              ))}
              {insurances.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500">No insurance records found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
