import { useState } from 'react';
import { 
  BarChart2, TrendingUp, Users, Calendar, DollarSign, Download, 
  ChevronDown, Activity, UserPlus, CheckCircle, PieChart, Star,
  Clock, Lightbulb, HeartPulse, Filter
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

// Mock Data
const patientGrowthData = [
  { month: 'Jan', newPat: 120, returning: 240 },
  { month: 'Feb', newPat: 140, returning: 280 },
  { month: 'Mar', newPat: 180, returning: 320 },
  { month: 'Apr', newPat: 160, returning: 350 },
  { month: 'May', newPat: 210, returning: 410 },
  { month: 'Jun', newPat: 190, returning: 440 },
  { month: 'Jul', newPat: 230, returning: 490 },
  { month: 'Aug', newPat: 270, returning: 530 },
  { month: 'Sep', newPat: 250, returning: 510 },
  { month: 'Oct', newPat: 290, returning: 560 },
  { month: 'Nov', newPat: 320, returning: 610 },
  { month: 'Dec', newPat: 350, returning: 680 },
];

const apptAnalyticsData = [
  { day: 'Mon', completed: 42, pending: 15, cancelled: 4 },
  { day: 'Tue', completed: 48, pending: 12, cancelled: 3 },
  { day: 'Wed', completed: 51, pending: 18, cancelled: 5 },
  { day: 'Thu', completed: 45, pending: 14, cancelled: 2 },
  { day: 'Fri', completed: 55, pending: 10, cancelled: 6 },
  { day: 'Sat', completed: 35, pending: 22, cancelled: 8 },
  { day: 'Sun', completed: 25, pending: 8, cancelled: 2 },
];

const peakHoursData = [
  { time: '08 AM', val: 20 },
  { time: '09 AM', val: 45 },
  { time: '10 AM', val: 75 }, // peak
  { time: '11 AM', val: 85 }, // peak
  { time: '12 PM', val: 65 },
  { time: '01 PM', val: 35 },
  { time: '02 PM', val: 55 },
  { time: '03 PM', val: 60 },
  { time: '04 PM', val: 40 },
  { time: '05 PM', val: 25 },
];

export function Analytics() {
  // Filters State
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [isDateRangeOpen, setIsDateRangeOpen] = useState(false);
  const dateRangeOptions = ['Today', 'Last 7 Days', 'Last 30 Days', 'Last 3 Months', 'Last 6 Months', 'This Year'];

  const [deptFilter, setDeptFilter] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');

  const [patGrowthMetric, setPatGrowthMetric] = useState<'All' | 'New' | 'Returning'>('All');
  const [apptWeek, setApptWeek] = useState('This Week');

  const clearFilters = () => {
    setDeptFilter('');
    setDoctorFilter('');
    setTypeFilter('');
    setGenderFilter('');
  };

  // SVGs for Patient Growth (Line chart)
  const renderPatientGrowthSVG = () => {
    const maxVal = Math.max(...patientGrowthData.map(d => d.newPat + d.returning));
    
    const getCoordinates = (dataKey: 'newPat' | 'returning') => {
      return patientGrowthData.map((d, i) => {
        const x = (i / (patientGrowthData.length - 1)) * 100;
        const val = d[dataKey];
        const y = 100 - (val / (maxVal || 1)) * 100;
        return `${x},${y}`;
      }).join(' ');
    };

    return (
      <div className="relative h-48 w-full mt-4">
        {/* Y Axis grid lines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="border-b border-gray-100 w-full h-0"></div>
          ))}
        </div>
        
        <svg className="absolute inset-0 h-full w-full overflow-visible" preserveAspectRatio="none">
          {(patGrowthMetric === 'All' || patGrowthMetric === 'New') && (
            <polyline
              fill="none"
              stroke="#3b82f6" // blue-500
              strokeWidth="2"
              points={getCoordinates('newPat')}
              className="transition-all duration-500"
            />
          )}
          {(patGrowthMetric === 'All' || patGrowthMetric === 'Returning') && (
            <polyline
              fill="none"
              stroke="#10b981" // emerald-500
              strokeWidth="2"
              points={getCoordinates('returning')}
              className="transition-all duration-500"
            />
          )}
        </svg>

        {/* X Axis labels */}
        <div className="absolute -bottom-6 left-0 right-0 flex justify-between text-[10px] sm:text-xs text-gray-400">
          {patientGrowthData.map(d => (
            <span key={d.month}>{d.month}</span>
          ))}
        </div>
      </div>
    );
  };

  // SVGs for Revenue (Area chart)
  const renderRevenueSVG = () => {
    const revData = [32, 35, 41, 38, 46, 51, 55, 62, 58, 65, 70, 76];
    const maxVal = Math.max(...revData);
    
    const points = revData.map((val, i) => {
      const x = (i / (revData.length - 1)) * 100;
      const y = 100 - (val / maxVal) * 100;
      return `${x},${y}`;
    }).join(' ');
    
    // Closed polygon for area
    const areaPoints = `0,100 ${points} 100,100`;

    return (
      <div className="relative h-32 w-full mt-2">
        <svg className="absolute inset-0 h-full w-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
           <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2"/>
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0"/>
              </linearGradient>
           </defs>
           <polygon fill="url(#revGrad)" points={areaPoints} />
           <polyline fill="none" stroke="#3b82f6" strokeWidth="2" points={points} vectorEffect="non-scaling-stroke"/>
        </svg>
      </div>
    );
  };

  return (
    <div className="p-4 sm:p-6 max-w-[1600px] mx-auto space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-sm text-gray-500 mt-1">Monitor healthcare performance, patient trends, appointments, and operational insights.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Button 
              variant="outline" 
              onClick={() => setIsDateRangeOpen(!isDateRangeOpen)}
              className="w-full sm:w-44 justify-between bg-white"
            >
              <span className="flex items-center"><Calendar className="w-4 h-4 mr-2 text-gray-500"/> {dateRange}</span>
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
                      onClick={() => { setDateRange(option); setIsDateRangeOpen(false); }}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <Button variant="primary">
            <Download className="w-4 h-4 mr-2" /> Export Analytics
          </Button>
        </div>
      </div>

      {/* 11. Analytics Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
             <div className="flex items-center gap-2 text-sm text-gray-700 font-medium">
               <Filter className="w-4 h-4 text-gray-400" /> Filter Data:
             </div>
             <div className="flex flex-wrap gap-3 w-full lg:w-auto">
               <select 
                 className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white flex-1 sm:flex-none min-w-[140px]"
                 value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
               >
                 <option value="">All Departments</option>
                 <option value="Cardiology">Cardiology</option>
                 <option value="Neurology">Neurology</option>
                 <option value="Pediatrics">Pediatrics</option>
               </select>
               <select 
                 className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white flex-1 sm:flex-none min-w-[140px]"
                 value={doctorFilter} onChange={e => setDoctorFilter(e.target.value)}
               >
                 <option value="">All Doctors</option>
                 <option value="Carter">Dr. Emily Carter</option>
                 <option value="Smith">Dr. Michael Smith</option>
               </select>
               <select 
                 className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white flex-1 sm:flex-none min-w-[150px]"
                 value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
               >
                 <option value="">All Appt Types</option>
                 <option value="Consultation">Consultation</option>
                 <option value="Follow-up">Follow-up</option>
               </select>
               <select 
                 className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white flex-1 sm:flex-none min-w-[120px]"
                 value={genderFilter} onChange={e => setGenderFilter(e.target.value)}
               >
                 <option value="">Any Gender</option>
                 <option value="Male">Male</option>
                 <option value="Female">Female</option>
               </select>
               
               {(deptFilter || doctorFilter || typeFilter || genderFilter) && (
                 <Button variant="ghost" size="sm" onClick={clearFilters} className="text-gray-500">
                   Reset
                 </Button>
               )}
             </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {[
          { label: 'Total Patients', val: '2,847', growth: '+12.5%', isUp: true, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'New Patients', val: '486', growth: '+8.4%', isUp: true, icon: UserPlus, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Appointments', val: '1,284', growth: '+14.2%', isUp: true, icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Completion Rate', val: '92.6%', growth: '+3.8%', isUp: true, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Revenue', val: '$48,290', growth: '+14.3%', isUp: true, icon: DollarSign, color: 'text-amber-600', bg: 'bg-amber-50' },
        ].map((kpi, i) => (
          <Card key={i} className="hover:shadow-md transition-shadow group">
            <CardContent className="p-4 sm:p-5">
              <div className="flex justify-between items-start mb-3">
                <div className={`p-2.5 rounded-lg ${kpi.bg} ${kpi.color}`}>
                  <kpi.icon className="w-5 h-5" />
                </div>
                <div className={`flex items-center text-xs font-semibold px-2 py-1 rounded-full ${kpi.isUp ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                  {kpi.isUp ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingUp className="w-3 h-3 mr-1 rotate-180" />}
                  {kpi.growth}
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900">{kpi.val}</h3>
              <p className="text-sm font-medium text-gray-500 mt-1">{kpi.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Row 1: Patient Growth & Revenue Analytics */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* 3. Patient Growth Analytics */}
        <Card className="xl:col-span-2">
          <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
               <h2 className="font-semibold text-gray-900 flex items-center">
                 <Activity className="w-5 h-5 mr-2 text-blue-600" /> Patient Growth
               </h2>
               <p className="text-xs text-gray-500 mt-0.5">Patient registration trends over time</p>
            </div>
            
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
               {/* Legend */}
               <div className="flex items-center gap-3 text-xs">
                 <span className="flex items-center text-gray-600"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 mr-1.5"></span> New</span>
                 <span className="flex items-center text-gray-600"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5"></span> Returning</span>
               </div>
               
               <div className="flex bg-gray-100 p-1 rounded-lg">
                 {(['All', 'New', 'Returning'] as const).map(metric => (
                   <button 
                     key={metric}
                     onClick={() => setPatGrowthMetric(metric)}
                     className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                       patGrowthMetric === metric ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                     }`}
                   >
                     {metric === 'All' ? 'Patients' : metric === 'New' ? 'New Registrations' : 'Returning Patients'}
                   </button>
                 ))}
               </div>
            </div>
          </div>
          <CardContent className="p-6 pb-10">
             {renderPatientGrowthSVG()}
          </CardContent>
        </Card>

        {/* 5. Revenue Analytics */}
        <Card className="flex flex-col">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900 flex items-center">
              <DollarSign className="w-5 h-5 mr-2 text-amber-600" /> Revenue Overview
            </h2>
          </div>
          <CardContent className="p-6 flex-1 flex flex-col">
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">$48,290</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Avg / Appt</p>
                <p className="text-2xl font-bold text-gray-900">$125.40</p>
              </div>
            </div>
            
            <div className="space-y-3 text-sm flex-1">
              <div className="flex justify-between items-center">
                <span className="flex items-center text-gray-600"><span className="w-2 h-2 rounded-full bg-blue-500 mr-2"></span> Consultations</span>
                <span className="font-medium text-gray-900">$24,150</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center text-gray-600"><span className="w-2 h-2 rounded-full bg-indigo-500 mr-2"></span> Procedures</span>
                <span className="font-medium text-gray-900">$18,400</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center text-gray-600"><span className="w-2 h-2 rounded-full bg-gray-400 mr-2"></span> Other</span>
                <span className="font-medium text-gray-900">$5,740</span>
              </div>
            </div>

            <div className="mt-auto pt-4">
              {renderRevenueSVG()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Appointment Analytics & Demographics */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* 4. Appointment Analytics */}
        <Card className="xl:col-span-2">
           <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h2 className="font-semibold text-gray-900 flex items-center">
              <BarChart2 className="w-5 h-5 mr-2 text-indigo-600" /> Appointment Analytics
            </h2>
            <select 
              className="border border-gray-200 rounded-lg text-xs font-medium px-3 py-1.5 outline-none focus:ring-1 focus:ring-blue-500 bg-white"
              value={apptWeek} onChange={e => setApptWeek(e.target.value)}
            >
              <option value="This Week">This Week</option>
              <option value="Last Week">Last Week</option>
              <option value="This Month">This Month</option>
            </select>
          </div>
          <CardContent className="p-6">
             {/* Legend */}
             <div className="flex justify-end gap-4 text-xs mb-6">
                 <span className="flex items-center text-gray-600"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 mr-1.5"></span> Completed</span>
                 <span className="flex items-center text-gray-600"><span className="w-2.5 h-2.5 rounded-sm bg-amber-400 mr-1.5"></span> Pending</span>
                 <span className="flex items-center text-gray-600"><span className="w-2.5 h-2.5 rounded-sm bg-red-400 mr-1.5"></span> Cancelled</span>
             </div>

             <div className="h-48 w-full flex items-end justify-between gap-2 sm:gap-6 relative">
               {/* Y Grid */}
               <div className="absolute inset-0 flex flex-col justify-between pointer-events-none z-0">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="border-b border-gray-100 border-dashed w-full h-0"></div>
                  ))}
               </div>

               {/* Bars */}
               {apptAnalyticsData.map((d) => {
                 const maxDayVal = 80; // arbitrary max for scale
                 return (
                   <div key={d.day} className="flex flex-col items-center flex-1 h-full justify-end group z-10">
                     <div className="flex gap-1 h-full items-end justify-center w-full">
                       {/* Completed */}
                       <div className="w-2 sm:w-4 bg-emerald-500 rounded-t-sm" style={{ height: `${(d.completed/maxDayVal)*100}%` }}></div>
                       {/* Pending */}
                       <div className="w-2 sm:w-4 bg-amber-400 rounded-t-sm" style={{ height: `${(d.pending/maxDayVal)*100}%` }}></div>
                       {/* Cancelled */}
                       <div className="w-2 sm:w-4 bg-red-400 rounded-t-sm" style={{ height: `${(d.cancelled/maxDayVal)*100}%` }}></div>
                     </div>
                     <span className="text-xs text-gray-500 mt-3 font-medium">{d.day}</span>
                   </div>
                 );
               })}
             </div>
          </CardContent>
        </Card>

        {/* 6. Patient Demographics */}
        <Card>
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900 flex items-center">
              <PieChart className="w-5 h-5 mr-2 text-blue-600" /> Patient Demographics
            </h2>
          </div>
          <CardContent className="p-6">
             <div className="flex justify-center mb-6 relative">
                {/* SVG Donut */}
                <svg viewBox="0 0 100 100" className="w-32 h-32 transform -rotate-90">
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#8b5cf6" strokeWidth="20" /> {/* Female Purple 54% */}
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#3b82f6" strokeWidth="20" strokeDasharray="251.3" strokeDashoffset={251.3 - (251.3 * 0.46)} /> {/* Male Blue 46% */}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Users className="w-6 h-6 text-gray-400" />
                </div>
             </div>
             
             <div className="flex justify-center gap-6 mb-8 text-sm">
                <span className="flex items-center font-medium"><span className="w-3 h-3 rounded-full bg-blue-500 mr-2"></span> Male (46%)</span>
                <span className="flex items-center font-medium"><span className="w-3 h-3 rounded-full bg-purple-500 mr-2"></span> Female (54%)</span>
             </div>

             <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4 border-t border-gray-100 pt-4">Age Groups</h3>
             <div className="space-y-4">
                {[
                  { group: '0–17', val: 15 },
                  { group: '18–30', val: 25 },
                  { group: '31–45', val: 30 },
                  { group: '46–60', val: 20 },
                  { group: '60+', val: 10 }
                ].map(a => (
                  <div key={a.group} className="flex items-center gap-3">
                    <span className="text-xs font-medium text-gray-600 w-12">{a.group}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                      <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${a.val}%` }}></div>
                    </div>
                    <span className="text-xs font-semibold text-gray-900 w-8 text-right">{a.val}%</span>
                  </div>
                ))}
             </div>
          </CardContent>
        </Card>

      </div>

      {/* Row 3: Peak Hours, Insights, Top Doctors */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        
        {/* 9. Appointment Peak Hours */}
        <Card>
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-amber-500" /> Appointment Peak Hours
            </h2>
          </div>
          <CardContent className="p-6">
            <div className="h-32 flex items-end gap-1 mb-4">
               {peakHoursData.map(d => {
                 const isPeak = d.val > 70;
                 return (
                   <div key={d.time} className="flex-1 flex flex-col justify-end items-center group relative">
                     <div 
                       className={`w-full rounded-t-sm transition-colors ${isPeak ? 'bg-amber-400' : 'bg-amber-100 group-hover:bg-amber-200'}`}
                       style={{ height: `${d.val}%` }}
                     ></div>
                   </div>
                 );
               })}
            </div>
            <div className="flex justify-between text-[10px] text-gray-400 font-medium mb-6">
              <span>08 AM</span>
              <span>12 PM</span>
              <span>05 PM</span>
            </div>
            <div className="bg-amber-50 rounded-lg p-3 flex items-start gap-3 border border-amber-100/50">
              <Lightbulb className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-gray-900">Peak Insight</p>
                <p className="text-xs text-gray-600 mt-0.5">Peak appointment time is heavily clustered between 10:00 AM – 12:00 PM.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 10. AI Key Insights */}
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
          <div className="p-5 border-b border-blue-100/50">
            <h2 className="font-semibold text-blue-900 flex items-center">
              <Lightbulb className="w-5 h-5 mr-2 text-blue-600" /> Key Insights
            </h2>
          </div>
          <CardContent className="p-5 space-y-4">
             <div className="flex gap-3">
               <div className="mt-1 bg-blue-100 p-1.5 rounded-md text-blue-600 shrink-0"><UserPlus className="w-4 h-4"/></div>
               <div>
                 <p className="text-sm font-semibold text-gray-900">Patient Growth</p>
                 <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">Patient registrations increased by 12.5% compared with the previous period.</p>
               </div>
             </div>
             <div className="flex gap-3">
               <div className="mt-1 bg-indigo-100 p-1.5 rounded-md text-indigo-600 shrink-0"><Clock className="w-4 h-4"/></div>
               <div>
                 <p className="text-sm font-semibold text-gray-900">Appointment Demand</p>
                 <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">Morning appointments are consistently the busiest across all departments.</p>
               </div>
             </div>
             <div className="flex gap-3">
               <div className="mt-1 bg-emerald-100 p-1.5 rounded-md text-emerald-600 shrink-0"><Activity className="w-4 h-4"/></div>
               <div>
                 <p className="text-sm font-semibold text-gray-900">Department Performance</p>
                 <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">Pediatrics currently has the highest appointment completion rate at 95%.</p>
               </div>
             </div>
             <div className="flex gap-3">
               <div className="mt-1 bg-amber-100 p-1.5 rounded-md text-amber-600 shrink-0"><DollarSign className="w-4 h-4"/></div>
               <div>
                 <p className="text-sm font-semibold text-gray-900">Revenue</p>
                 <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">Average revenue per appointment increased this month.</p>
               </div>
             </div>
          </CardContent>
        </Card>

        {/* 8. Top Performing Doctors */}
        <Card className="md:col-span-2 xl:col-span-1">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900 flex items-center">
              <Star className="w-5 h-5 mr-2 text-emerald-500" /> Top Performing Doctors
            </h2>
          </div>
          <CardContent className="p-0">
             <div className="divide-y divide-gray-100">
                {[
                  { name: 'Dr. Emily Carter', spec: 'Cardiologist', appt: 182, comp: '96%', rate: '4.9', bg: 'bg-blue-100 text-blue-700' },
                  { name: 'Dr. Michael Smith', spec: 'Neurologist', appt: 164, comp: '94%', rate: '4.8', bg: 'bg-indigo-100 text-indigo-700' },
                  { name: 'Dr. Sarah Wilson', spec: 'Dermatologist', appt: 148, comp: '93%', rate: '4.8', bg: 'bg-purple-100 text-purple-700' },
                ].map((doc, idx) => (
                  <div key={idx} className="p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                     <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${doc.bg}`}>
                       {doc.name.charAt(4)}
                     </div>
                     <div className="flex-1">
                        <p className="font-semibold text-gray-900 text-sm">{doc.name}</p>
                        <p className="text-xs text-gray-500">{doc.spec}</p>
                     </div>
                     <div className="text-right">
                        <div className="flex items-center gap-1 text-sm font-semibold text-gray-900 justify-end">
                           <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {doc.rate}
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5">{doc.appt} Appts • {doc.comp}</p>
                     </div>
                  </div>
                ))}
             </div>
             <div className="p-3 border-t border-gray-100">
                <Button variant="ghost" size="sm" className="w-full text-blue-600 text-xs">View All Doctors</Button>
             </div>
          </CardContent>
        </Card>

      </div>

      {/* Row 4: Department Performance */}
      <Card className="overflow-hidden bg-white">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900 flex items-center">
            <HeartPulse className="w-5 h-5 mr-2 text-red-500" /> Department Performance
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-500 border-b border-gray-200 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Patients</th>
                <th className="px-6 py-4">Appointments</th>
                <th className="px-6 py-4">Completion Rate</th>
                <th className="px-6 py-4">Patient Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {[
                { name: 'Cardiology', pat: 486, appt: 182, rate: 94, score: 4.9 },
                { name: 'Neurology', pat: 362, appt: 164, rate: 91, score: 4.8 },
                { name: 'Orthopedics', pat: 428, appt: 171, rate: 89, score: 4.7 },
                { name: 'Pediatrics', pat: 514, appt: 216, rate: 95, score: 4.9 },
                { name: 'Dermatology', pat: 286, appt: 128, rate: 92, score: 4.8 }
              ].map((dept, i) => (
                <tr key={i} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-gray-900">{dept.name}</td>
                  <td className="px-6 py-4 text-gray-600">{dept.pat}</td>
                  <td className="px-6 py-4 text-gray-600">{dept.appt}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3 w-48">
                      <div className="flex-1 bg-gray-100 rounded-full h-2">
                        <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${dept.rate}%` }}></div>
                      </div>
                      <span className="font-semibold text-gray-900">{dept.rate}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 font-medium text-gray-900">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" /> {dept.score}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

    </div>
  );
}
