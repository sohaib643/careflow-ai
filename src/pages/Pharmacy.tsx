import { useState, useEffect, useMemo } from 'react';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { fetchApi } from '../lib/api';
import { 
  Search, 
  Plus, 
  Filter, 
  MoreVertical,
  Pill,
  AlertTriangle,
  History,
  TrendingDown,
  TrendingUp,
  Package,
  Activity
} from 'lucide-react';

interface Medicine {
  id: string;
  name: string;
  genericName?: string;
  category: string;
  stock: number;
  minStock: number;
  sellingPrice: number;
  status: string;
  expiryDate?: string;
}

export function Pharmacy() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      const data = await fetchApi('/medicines');
      setMedicines(data);
    } catch (error) {
      console.error('Failed to fetch medicines', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['All', ...Array.from(new Set(medicines.map(m => m.category)))];

  const filteredMedicines = useMemo(() => {
    return medicines.filter(m => {
      const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           (m.genericName && m.genericName.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = categoryFilter === 'All' || m.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [medicines, searchTerm, categoryFilter]);

  const lowStockCount = medicines.filter(m => m.stock <= m.minStock).length;
  const totalStockValue = medicines.reduce((sum, m) => sum + (m.stock * m.sellingPrice), 0);

  const handleTransaction = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedMedicine) return;
    
    const formData = new FormData(e.currentTarget);
    const type = formData.get('type') as string;
    const quantity = parseInt(formData.get('quantity') as string);
    const notes = formData.get('notes') as string;
    
    try {
      await fetchApi(`/medicines/${selectedMedicine.id}/inventory`, { method: 'POST', body: JSON.stringify({ type, quantity, notes }) });
      await fetchMedicines();
      setIsTransactionModalOpen(false);
      setSelectedMedicine(null);
    } catch(err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pharmacy Management</h1>
          <p className="text-gray-500 text-sm mt-1">Manage medicines, inventory, and dispensing</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <Button variant="outline" className="w-full sm:w-auto">
            <History className="w-4 h-4 mr-2" />
            Stock History
          </Button>
          <Button variant="primary" className="w-full sm:w-auto" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Medicine
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center">
          <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-4">
            <Pill className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Medicines</p>
            <p className="text-2xl font-bold text-gray-900">{medicines.length}</p>
          </div>
        </Card>
        
        <Card className="p-4 flex items-center">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mr-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Low Stock Alerts</p>
            <p className="text-2xl font-bold text-gray-900">{lowStockCount}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center">
          <div className="w-12 h-12 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-4">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Inventory Value</p>
            <p className="text-2xl font-bold text-gray-900">${totalStockValue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row gap-4 justify-between items-center bg-gray-50/50">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search medicines..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          
          <div className="flex gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-48">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <select
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm bg-white appearance-none outline-none focus:ring-2 focus:ring-blue-500"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 bg-gray-50 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-medium">Medicine Name</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Stock Level</th>
                <th className="px-6 py-4 font-medium">Price</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    <Activity className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-500" />
                    Loading pharmacy data...
                  </td>
                </tr>
              ) : filteredMedicines.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No medicines found.
                  </td>
                </tr>
              ) : (
                filteredMedicines.map((medicine) => (
                  <tr key={medicine.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{medicine.name}</div>
                      <div className="text-xs text-gray-500">{medicine.genericName}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="default">{medicine.category}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <span className={`font-medium ${medicine.stock <= medicine.minStock ? 'text-red-600' : 'text-gray-900'}`}>
                          {medicine.stock} units
                        </span>
                        {medicine.stock <= medicine.minStock && (
                          <AlertTriangle className="w-4 h-4 text-red-500 ml-2" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      ${medicine.sellingPrice.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={medicine.status === 'Active' ? 'success' : 'default'}>
                        {medicine.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setSelectedMedicine(medicine);
                            setIsTransactionModalOpen(true);
                          }}
                        >
                          Update Stock
                        </Button>
                        <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Transaction Modal */}
      <Modal 
        isOpen={isTransactionModalOpen} 
        onClose={() => setIsTransactionModalOpen(false)} 
        title={`Update Stock: ${selectedMedicine?.name}`}
      >
        <form onSubmit={handleTransaction} className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <Select 
                name="type" 
                label="Transaction Type" 
                options={[
                  { label: 'Stock In (Receive)', value: 'In' },
                  { label: 'Stock Out (Dispense)', value: 'Out' },
                  { label: 'Adjustment (Loss/Damage)', value: 'Adjustment' }
                ]} 
                required 
              />
            </div>
            <div className="flex-1">
              <Input name="quantity" label="Quantity" type="number" min="1" required />
            </div>
          </div>
          <Input name="notes" label="Notes (Optional)" placeholder="e.g. Received from supplier" />
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
            <Button variant="outline" type="button" onClick={() => setIsTransactionModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Confirm Update</Button>
          </div>
        </form>
      </Modal>

      {/* Add Medicine Modal (Simplified for demo) */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add New Medicine">
        <form className="space-y-4" onSubmit={async (e) => {
          e.preventDefault();
          const formData = new FormData(e.currentTarget);
          try {
            await fetchApi('/medicines', { method: 'POST', body: JSON.stringify({
              name: formData.get('name'),
              genericName: formData.get('genericName'),
              category: formData.get('category'),
              stock: parseInt(formData.get('stock') as string),
              minStock: parseInt(formData.get('minStock') as string),
              sellingPrice: parseFloat(formData.get('sellingPrice') as string),
              status: 'Active' })
            });
            fetchMedicines();
            setIsAddModalOpen(false);
          } catch(err) {
            console.error(err);
          }
        }}>
          <Input name="name" label="Medicine Name" required />
          <Input name="genericName" label="Generic Name" />
          <Select name="category" label="Category" options={[
            { label: 'Antibiotics', value: 'Antibiotics' },
            { label: 'Painkillers', value: 'Painkillers' },
            { label: 'Vitamins', value: 'Vitamins' },
            { label: 'Syrup', value: 'Syrup' },
            { label: 'Ointment', value: 'Ointment' },
          ]} required />
          <div className="flex gap-4">
            <Input name="stock" label="Initial Stock" type="number" required defaultValue="0" />
            <Input name="minStock" label="Minimum Stock Alert" type="number" required defaultValue="10" />
          </div>
          <Input name="sellingPrice" label="Selling Price ($)" type="number" step="0.01" required />
          
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" type="button" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Add Medicine</Button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
