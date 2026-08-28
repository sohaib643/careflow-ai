import { useState, useEffect } from 'react';
import { 
  BarChart2, FileText, PieChart, Activity, TrendingUp, Users, Calendar, 
  DollarSign, Download, Printer, Plus, ChevronDown, CheckCircle, 
  Clock, Eye, Trash2, HeartPulse, Stethoscope, Building2, Pill
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Badge, type BadgeVariant } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/Select';
import { getReports, getReportAnalytics, createReport, deleteReport } from '../lib/api';

// Types
interface Report {
  id: string;
  name: string;
  type: string;
  date: string;
  generatedBy: string;
  status: 'Ready' | 'Processing' | 'Failed';
}

interface ChartDataPoint {
  month: string;
  patients: number;
  appointments: number;
  revenue: number;
}

// Mock Data




const getStatusVariant = (status: string): BadgeVariant => {
  switch (status) {
    case 'Ready': return 'success';
    case 'Processing': return 'warning';
    case 'Failed': return 'error';
    default: return 'default';
  }
};

export function Reports() {
  const [recentReportsData, setRecentReportsData] = useState<Report[]>([]);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [stats, setStats] = useState({ totalPatients: 0, totalAppointments: 0, totalPrescriptions: 0, totalRevenue: 0 });
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [reportsRes, analyticsRes] = await Promise.all([
        getReports(),
        getReportAnalytics()
      ]);
      setRecentReportsData(reportsRes.map((r: any) => ({
        id: r.id,
        name: r.name,
        type: r.type,
        date: new Date(r.createdAt).toLocaleDateString(),
        generatedBy: r.user?.firstName ? r.user.firstName + ' ' + r.user.lastName : 'Unknown',
        status: r.status
      })));
      setChartData(analyticsRes.chartData || []);
      if (analyticsRes.stats) setStats(analyticsRes.stats);
    } catch(e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);
  
  const handleGenerate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload = {
      name: formData.get('name') as string,
      type: formData.get('type') as string,
      dateRange: formData.get('dateRange') as string,
    };
    try {
      await createReport(payload);
      setIsGenerateModalOpen(false);
      loadData();
    } catch(err: any) {
      alert(err.message || 'Error creating report');
    }
  };
  
  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this report?')) {
      try {
        await deleteReport(id);
        if (selectedReport?.id === id) {
          setIsDetailsModalOpen(false);
          setSelectedReport(null);
        }
        loadData();
      } catch(err: any) {
        alert(err.message || 'Error deleting report');
      }
    }
  };

  // Main Analytics State
  const [selectedMetric, setSelectedMetric] = useState<'patients' | 'appointments' | 'revenue'>('revenue');
  
  // Date Range Dropdown
  const [isDateRangeOpen, setIsDateRangeOpen] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState('This Month');
  const dateRangeOptions = ['Today', 'This Week', 'This Month', 'Last Month', 'This Year', 'Custom Range'];

  // Modals state
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const openGenerateForm = () => {
    setIsGenerateModalOpen(true);
  };

  const openView = (report: Report) => {
    setSelectedReport(report);
    setIsDetailsModalOpen(true);
  };

  // Metric calculation for chart
  const maxMetricValue = chartData.length > 0 ? Math.max(...chartData.map(d => d[selectedMetric])) : 1;
  
  return (
    <div className="p-4 sm:p-6 max-w-[1600px] mx-auto space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <p className="text-sm text-gray-500 mt-1">Generate, analyze, and export healthcare management reports.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Button 
              variant="outline" 
              onClick={() => setIsDateRangeOpen(!isDateRangeOpen)}
              className="w-full sm:w-40 justify-between bg-white"
            >
              <span className="flex items-center"><Calendar className="w-4 h-4 mr-2 text-gray-500"/> {selectedDateRange}</span>
              <ChevronDown className="w-4 h-4 text-gray-500" />
            </Button>
            {isDateRangeOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setIsDateRangeOpen(false)}></div>
                <div className="absolute right-0 top-full mt-1 w-full sm:w-48 bg-white border border-gray-100 rounded-lg shadow-lg z-20 py-1">
                  {dateRangeOptions.map(option => (
                    <button 
                      key={option}
                      className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 w-full text-left"
                      onClick={() => { setSelectedDateRange(option); setIsDateRangeOpen(false); }}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <Button onClick={openGenerateForm}>
            <Plus className="w-4 h-4 mr-2" /> Generate Report
          </Button>
        </div>
      </div>

      {/* 2. Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Total Patients</p>
              <h3 className="text-2xl font-bold text-gray-900 flex items-center">
                {stats.totalPatients.toLocaleString()} <span className="text-xs text-emerald-600 ml-2 font-medium bg-emerald-50 px-2 py-0.5 rounded-full flex items-center"><TrendingUp className="w-3 h-3 mr-1"/> 12%</span>
              </h3>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Users className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Appointments</p>
              <h3 className="text-2xl font-bold text-gray-900 flex items-center">
                {stats.totalAppointments.toLocaleString()} <span className="text-xs text-emerald-600 ml-2 font-medium bg-emerald-50 px-2 py-0.5 rounded-full flex items-center"><TrendingUp className="w-3 h-3 mr-1"/> 8%</span>
              </h3>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
              <Calendar className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Completed Visits</p>
              <h3 className="text-2xl font-bold text-gray-900 flex items-center">
                342 <span className="text-xs text-red-600 ml-2 font-medium bg-red-50 px-2 py-0.5 rounded-full flex items-center"><TrendingUp className="w-3 h-3 mr-1 rotate-180"/> 2%</span>
              </h3>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Total Revenue</p>
              <h3 className="text-2xl font-bold text-gray-900 flex items-center">
                $48,290 <span className="text-xs text-emerald-600 ml-2 font-medium bg-emerald-50 px-2 py-0.5 rounded-full flex items-center"><TrendingUp className="w-3 h-3 mr-1"/> 15%</span>
              </h3>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
              <DollarSign className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left Column (Main Analytics) */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* 4. Main Analytics Section */}
          <Card>
            <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="font-semibold text-gray-900 flex items-center">
                <BarChart2 className="w-5 h-5 mr-2 text-blue-600" />
                Healthcare Performance
              </h2>
              <div className="flex bg-gray-100 p-1 rounded-lg">
                {(['patients', 'appointments', 'revenue'] as const).map(metric => (
                  <button 
                    key={metric}
                    onClick={() => setSelectedMetric(metric)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors capitalize ${
                      selectedMetric === metric ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {metric}
                  </button>
                ))}
              </div>
            </div>
            <CardContent className="p-6">
              <div className="h-[280px] w-full flex items-end justify-between gap-1 sm:gap-2">
                {chartData.map((d: any, i: number) => {
                  const val = d[selectedMetric];
                  const percentage = Math.max((val / maxMetricValue) * 100, 5); // min height 5%
                  return (
                    <div key={i} className="flex flex-col items-center flex-1 h-full justify-end group">
                      <div className="w-full max-w-[40px] bg-blue-50/50 rounded-t-md relative h-[240px] flex items-end justify-center">
                         {/* Bar */}
                         <div 
                           className="w-full bg-blue-500 rounded-t-md transition-all duration-500 group-hover:bg-blue-600 relative flex justify-center"
                           style={{ height: `${percentage}%` }}
                         >
                           {/* Tooltip */}
                           <div className="absolute -top-8 bg-gray-900 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                             {selectedMetric === 'revenue' ? '$' : ''}{val.toLocaleString()}
                           </div>
                         </div>
                      </div>
                      <span className="text-xs text-gray-500 mt-3 font-medium">{d.month}</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* 3. Report Categories */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Report Categories</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               
               <Card className="hover:shadow-md transition-all hover:border-blue-100 group">
                 <CardContent className="p-4 flex items-start gap-4">
                   <div className="p-3 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                     <Users className="w-5 h-5" />
                   </div>
                   <div className="flex-1">
                     <h3 className="font-semibold text-gray-900">Patient Reports</h3>
                     <p className="text-xs text-gray-500 mt-1 mb-3 line-clamp-2">Patient registrations, demographics, and activity.</p>
                     <Button variant="outline" size="sm" className="w-full text-xs">View Report</Button>
                   </div>
                 </CardContent>
               </Card>
               
               <Card className="hover:shadow-md transition-all hover:border-blue-100 group">
                 <CardContent className="p-4 flex items-start gap-4">
                   <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                     <Calendar className="w-5 h-5" />
                   </div>
                   <div className="flex-1">
                     <h3 className="font-semibold text-gray-900">Appointment Reports</h3>
                     <p className="text-xs text-gray-500 mt-1 mb-3 line-clamp-2">Appointments, cancellations, completion rates, and schedules.</p>
                     <Button variant="outline" size="sm" className="w-full text-xs">View Report</Button>
                   </div>
                 </CardContent>
               </Card>

               <Card className="hover:shadow-md transition-all hover:border-blue-100 group">
                 <CardContent className="p-4 flex items-start gap-4">
                   <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                     <Stethoscope className="w-5 h-5" />
                   </div>
                   <div className="flex-1">
                     <h3 className="font-semibold text-gray-900">Doctor Reports</h3>
                     <p className="text-xs text-gray-500 mt-1 mb-3 line-clamp-2">Doctor performance, availability, and patient workload.</p>
                     <Button variant="outline" size="sm" className="w-full text-xs">View Report</Button>
                   </div>
                 </CardContent>
               </Card>

               <Card className="hover:shadow-md transition-all hover:border-blue-100 group">
                 <CardContent className="p-4 flex items-start gap-4">
                   <div className="p-3 bg-amber-50 text-amber-600 rounded-lg group-hover:bg-amber-500 group-hover:text-white transition-colors">
                     <Building2 className="w-5 h-5" />
                   </div>
                   <div className="flex-1">
                     <h3 className="font-semibold text-gray-900">Department Reports</h3>
                     <p className="text-xs text-gray-500 mt-1 mb-3 line-clamp-2">Department activity, doctors, patients, and appointments.</p>
                     <Button variant="outline" size="sm" className="w-full text-xs">View Report</Button>
                   </div>
                 </CardContent>
               </Card>

               <Card className="hover:shadow-md transition-all hover:border-blue-100 group">
                 <CardContent className="p-4 flex items-start gap-4">
                   <div className="p-3 bg-teal-50 text-teal-600 rounded-lg group-hover:bg-teal-600 group-hover:text-white transition-colors">
                     <DollarSign className="w-5 h-5" />
                   </div>
                   <div className="flex-1">
                     <h3 className="font-semibold text-gray-900">Financial Reports</h3>
                     <p className="text-xs text-gray-500 mt-1 mb-3 line-clamp-2">Revenue, payments, and financial performance.</p>
                     <Button variant="outline" size="sm" className="w-full text-xs">View Report</Button>
                   </div>
                 </CardContent>
               </Card>

               <Card className="hover:shadow-md transition-all hover:border-blue-100 group">
                 <CardContent className="p-4 flex items-start gap-4">
                   <div className="p-3 bg-purple-50 text-purple-600 rounded-lg group-hover:bg-purple-600 group-hover:text-white transition-colors">
                     <Pill className="w-5 h-5" />
                   </div>
                   <div className="flex-1">
                     <h3 className="font-semibold text-gray-900">Prescription Reports</h3>
                     <p className="text-xs text-gray-500 mt-1 mb-3 line-clamp-2">Prescription volume, medicines, and medication trends.</p>
                     <Button variant="outline" size="sm" className="w-full text-xs">View Report</Button>
                   </div>
                 </CardContent>
               </Card>

            </div>
          </div>
        </div>

        {/* Right Column (Sidebar Analytics) */}
        <div className="space-y-6">
          
          {/* 6. Appointment Report */}
          <Card>
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900 flex items-center">
                <PieChart className="w-4 h-4 mr-2 text-blue-600" /> Appointment Overview
              </h2>
            </div>
            <CardContent className="p-5">
              <div className="flex justify-center mb-6">
                <div className="relative w-40 h-40">
                  <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                    {/* Background Circle */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f3f4f6" strokeWidth="20" />
                    {/* Cancelled (Red) - 10% */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#ef4444" strokeWidth="20" strokeDasharray="251.3" strokeDashoffset={251.3 - (251.3 * 1.0)} />
                    {/* Pending (Amber) - 25% */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f59e0b" strokeWidth="20" strokeDasharray="251.3" strokeDashoffset={251.3 - (251.3 * 0.9)} />
                    {/* Completed (Emerald) - 65% */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#10b981" strokeWidth="20" strokeDasharray="251.3" strokeDashoffset={251.3 - (251.3 * 0.65)} />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-gray-900">{stats.totalAppointments.toLocaleString()}</span>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold">Total</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="flex items-center text-gray-700"><span className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></span> Completed</span>
                  <span className="font-semibold text-gray-900">251</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center text-gray-700"><span className="w-3 h-3 rounded-full bg-amber-500 mr-2"></span> Pending</span>
                  <span className="font-semibold text-gray-900">96</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center text-gray-700"><span className="w-3 h-3 rounded-full bg-red-500 mr-2"></span> Cancelled</span>
                  <span className="font-semibold text-gray-900">39</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 7. Patient Demographics */}
          <Card>
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900 flex items-center">
                <Activity className="w-4 h-4 mr-2 text-blue-600" /> Patient Demographics
              </h2>
            </div>
            <CardContent className="p-5 space-y-6">
              
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Gender</h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-gray-700">Female</span>
                      <span className="text-gray-900 font-semibold">54%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: `54%` }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-gray-700">Male</span>
                      <span className="text-gray-900 font-semibold">46%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `46%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Age Groups</h3>
                <div className="space-y-3">
                  {[
                    { group: '0â€“17', val: 15 },
                    { group: '18â€“30', val: 25 },
                    { group: '31â€“45', val: 30 },
                    { group: '46â€“60', val: 20 },
                    { group: '60+', val: 10 }
                  ].map(a => (
                    <div key={a.group}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-gray-700">{a.group}</span>
                        <span className="text-gray-900 font-semibold">{a.val}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5">
                        <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${a.val}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </CardContent>
          </Card>
        </div>
      </div>

      {/* 5. Department Performance */}
      <Card className="overflow-hidden bg-white">
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900 flex items-center">
            <HeartPulse className="w-4 h-4 mr-2 text-blue-600" /> Department Performance
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-500 border-b border-gray-200 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Patients</th>
                <th className="px-6 py-4">Appointments</th>
                <th className="px-6 py-4">Doctors</th>
                <th className="px-6 py-4">Completion Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {[
                { name: 'Cardiology', pat: 486, appt: 82, doc: 18, rate: 94 },
                { name: 'Neurology', pat: 362, appt: 64, doc: 14, rate: 91 },
                { name: 'Orthopedics', pat: 428, appt: 71, doc: 16, rate: 89 },
                { name: 'Pediatrics', pat: 514, appt: 96, doc: 22, rate: 95 },
                { name: 'Dermatology', pat: 286, appt: 48, doc: 11, rate: 92 }
              ].map((dept, i) => (
                <tr key={i} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-gray-900">{dept.name}</td>
                  <td className="px-6 py-4 text-gray-600">{dept.pat} patients</td>
                  <td className="px-6 py-4 text-gray-600">{dept.appt} appointments</td>
                  <td className="px-6 py-4 text-gray-600">{dept.doc} doctors</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3 w-48">
                      <div className="flex-1 bg-gray-100 rounded-full h-2">
                        <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${dept.rate}%` }}></div>
                      </div>
                      <span className="font-semibold text-gray-900">{dept.rate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 8. Recent Reports */}
      <Card className="overflow-hidden bg-white">
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900 flex items-center">
            <FileText className="w-4 h-4 mr-2 text-blue-600" /> Recent Reports
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-500 border-b border-gray-200 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Report Name</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Generated By</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentReportsData.map(report => (
                <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-gray-900">{report.name}</p>
                    <p className="text-xs text-gray-500">{report.id}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{report.type}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center text-gray-600">
                      <Clock className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
                      {report.date}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-900">{report.generatedBy}</td>
                  <td className="px-6 py-4">
                    <Badge variant={getStatusVariant(report.status)}>{report.status}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                       <Button variant="ghost" size="sm" className="h-8 px-2 text-gray-500 hover:text-blue-600" onClick={() => openView(report)}>
                         <Eye className="w-4 h-4" />
                       </Button>
                       <Button variant="ghost" size="sm" className="h-8 px-2 text-gray-500 hover:text-gray-900" disabled={report.status !== 'Ready'}>
                         <Download className="w-4 h-4" />
                       </Button>
                       <Button variant="ghost" size="sm" className="h-8 px-2 text-gray-500 hover:text-red-600" onClick={() => handleDelete(report.id)}>
                         <Trash2 className="w-4 h-4" />
                       </Button>
                    </div>
                  </td>
                </tr>
              ))}
              
              {recentReportsData.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                        <FileText className="w-6 h-6 text-gray-400" />
                      </div>
                      <h3 className="text-base font-medium text-gray-900">No reports available</h3>
                      <p className="text-sm text-gray-500 mt-1 max-w-sm">Generate a report to see it here.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 9. Generate Report Modal */}
      <Modal isOpen={isGenerateModalOpen} onClose={() => setIsGenerateModalOpen(false)} title="Generate Report" maxWidth="lg">
        <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); setIsGenerateModalOpen(false); }}>
          
          <Select label="Report Type" options={[
            {label: 'Patient Report', value: 'Patient Report'}, 
            {label: 'Appointment Report', value: 'Appointment Report'}, 
            {label: 'Doctor Report', value: 'Doctor Report'},
            {label: 'Department Report', value: 'Department Report'},
            {label: 'Financial Report', value: 'Financial Report'},
            {label: 'Prescription Report', value: 'Prescription Report'}
          ]} required />

          <Select label="Date Range" options={[
            {label: 'Today', value: 'Today'}, 
            {label: 'This Week', value: 'This Week'}, 
            {label: 'This Month', value: 'This Month'},
            {label: 'Last Month', value: 'Last Month'},
            {label: 'Custom Range', value: 'Custom Range'}
          ]} required />

          <Select label="Department (Optional)" options={[
            {label: 'All Departments', value: ''}, 
            {label: 'Cardiology', value: 'Cardiology'}, 
            {label: 'Neurology', value: 'Neurology'}, 
            {label: 'General Medicine', value: 'General Medicine'},
            {label: 'Pediatrics', value: 'Pediatrics'}
          ]} />

          <Select label="Doctor (Optional)" options={[
            {label: 'All Doctors', value: ''}, 
            {label: 'Dr. Emily Carter', value: 'Dr. Emily Carter'}, 
            {label: 'Dr. Michael Smith', value: 'Dr. Michael Smith'}
          ]} />

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button variant="outline" type="button" onClick={() => setIsGenerateModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Generate Report</Button>
          </div>
        </form>
      </Modal>

      {/* 10. Report Details Modal */}
      <Modal isOpen={isDetailsModalOpen} onClose={() => setIsDetailsModalOpen(false)} title="Report Details" maxWidth="2xl">
        {selectedReport && (
          <div className="space-y-6">
            <div className="flex justify-between items-start pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedReport.name}</h2>
                <div className="flex gap-4 mt-2 text-sm text-gray-600">
                   <span className="flex items-center gap-1"><FileText className="w-4 h-4"/> Type: {selectedReport.type}</span>
                   <span className="flex items-center gap-1 text-gray-400">|</span>
                   <span className="flex items-center gap-1"><Calendar className="w-4 h-4"/> Date Range: Oct 2026</span>
                </div>
              </div>
              <Badge variant={getStatusVariant(selectedReport.status)} className="text-sm px-3 py-1">{selectedReport.status}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-gray-100">
               <div>
                  <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Generated Date</p>
                  <p className="font-medium text-gray-900">{selectedReport.date}</p>
               </div>
               <div>
                  <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Generated By</p>
                  <p className="font-medium text-gray-900">{selectedReport.generatedBy}</p>
               </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Summary Statistics</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-gray-50 border border-gray-100 rounded-lg text-center">
                  <p className="text-xs text-gray-500 uppercase font-medium mb-1">Total Records</p>
                  <p className="text-2xl font-bold text-gray-900">1,248</p>
                </div>
                <div className="p-4 bg-gray-50 border border-gray-100 rounded-lg text-center">
                  <p className="text-xs text-gray-500 uppercase font-medium mb-1">Growth</p>
                  <p className="text-2xl font-bold text-emerald-600">+12%</p>
                </div>
                <div className="p-4 bg-gray-50 border border-gray-100 rounded-lg text-center">
                  <p className="text-xs text-gray-500 uppercase font-medium mb-1">Accuracy</p>
                  <p className="text-2xl font-bold text-gray-900">98.5%</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-100 h-48 rounded-lg flex items-center justify-center border border-gray-200">
               <div className="text-center text-gray-400">
                 <BarChart2 className="w-8 h-8 mx-auto mb-2" />
                 <p className="text-sm font-medium">Chart Visualization Placeholder</p>
               </div>
            </div>

            {/* 11. Export Actions */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-gray-100">
              <Button variant="outline" onClick={() => setIsDetailsModalOpen(false)}>Close</Button>
              <Button variant="secondary" onClick={() => setIsDetailsModalOpen(false)}><Printer className="w-4 h-4 mr-2" /> Print</Button>
              <Button variant="outline" onClick={() => setIsDetailsModalOpen(false)}><FileText className="w-4 h-4 mr-2" /> Export CSV</Button>
              <Button variant="primary" onClick={() => setIsDetailsModalOpen(false)}><Download className="w-4 h-4 mr-2" /> Export PDF</Button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
}
