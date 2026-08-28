import { useState, useEffect } from 'react';
import { 
  Users, 
  Stethoscope, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  MoreVertical, 
  Plus, 
  CalendarPlus, 
  UserPlus, 
  FileSignature,
  ArrowRight,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge, type BadgeVariant } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { getDashboard } from '../lib/api';

const getStatusVariant = (status: string): BadgeVariant => {
  switch (status.toLowerCase()) {
    case 'completed': return 'success';
    case 'confirmed': return 'info';
    case 'pending': return 'warning';
    case 'cancelled': return 'error';
    default: return 'default';
  }
};

const BarChart = ({ data }: { data: { day: string, completed: number, upcoming: number }[] }) => {
  const maxVal = Math.max(...data.map(d => Math.max(d.completed, d.upcoming, 10))) * 1.2;

  return (
    <div className="mt-4 flex flex-col h-[280px]">
      <div className="flex-1 flex items-end justify-between gap-2 sm:gap-4 pt-4">
        {data.map((item, i) => (
          <div key={i} className="flex-1 flex flex-col justify-end items-center group relative">
            <div className="w-full flex justify-center gap-1 sm:gap-2 h-full items-end">
              <div 
                className="w-1/2 max-w-[16px] sm:max-w-[24px] bg-blue-600 rounded-t-sm transition-all duration-300 group-hover:opacity-80"
                style={{ height: `${(item.completed / maxVal) * 100}%` }}
              ></div>
              <div 
                className="w-1/2 max-w-[16px] sm:max-w-[24px] bg-blue-200 rounded-t-sm transition-all duration-300 group-hover:opacity-80"
                style={{ height: `${(item.upcoming / maxVal) * 100}%` }}
              ></div>
            </div>
            <span className="text-xs text-gray-500 mt-3">{item.day}</span>
            <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-xs rounded py-1 px-2 pointer-events-none whitespace-nowrap z-10">
              <p>Completed: {item.completed}</p>
              <p>Upcoming: {item.upcoming}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center gap-6 mt-6">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-600 rounded-sm"></div>
          <span className="text-xs text-gray-600">Completed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-200 rounded-sm"></div>
          <span className="text-xs text-gray-600">Upcoming</span>
        </div>
      </div>
    </div>
  );
};

const DonutChart = ({ patientDemographics: pd }: { patientDemographics: any }) => {
  const returningPct = pd?.total ? Math.round((pd.returning / pd.total) * 100) : 0;
  const newPct = pd?.total ? Math.round((pd.new / pd.total) * 100) : 0;
  const malePct = pd?.total ? Math.round((pd.male / pd.total) * 100) : 0;
  const femalePct = pd?.total ? Math.round((pd.female / pd.total) * 100) : 0;
  const returningDashOffset = 251.2 - (251.2 * (returningPct / 100));
  const newDashOffset = 251.2 - (251.2 * (newPct / 100));
  const newRotate = (returningPct / 100) * 360 - 90;

  return (
    <div className="flex flex-col items-center justify-center mt-6">
      <div className="relative w-48 h-48">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r="40" fill="transparent" stroke="#E5E7EB" strokeWidth="20" />
          <circle 
            cx="50" cy="50" r="40" 
            fill="transparent" 
            stroke="#2563EB" 
            strokeWidth="20" 
            strokeDasharray="251.2" 
            strokeDashoffset={returningDashOffset} 
            className="transition-all duration-1000 ease-out"
          />
          <circle 
            cx="50" cy="50" r="40" 
            fill="transparent" 
            stroke="#60A5FA" 
            strokeWidth="20" 
            strokeDasharray="251.2" 
            strokeDashoffset={newDashOffset} 
            className="transition-all duration-1000 ease-out"
            transform={`rotate(${newRotate + 90} 50 50)`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-gray-900">{pd?.total || 0}</span>
          <span className="text-xs text-gray-500">Total Patients</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 mt-8 w-full">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 bg-blue-600 rounded-sm"></div>
            <span className="text-sm text-gray-600">Returning</span>
          </div>
          <p className="text-lg font-semibold text-gray-900 ml-5">{returningPct}%</p>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 bg-blue-400 rounded-sm"></div>
            <span className="text-sm text-gray-600">New</span>
          </div>
          <p className="text-lg font-semibold text-gray-900 ml-5">{newPct}%</p>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 bg-indigo-500 rounded-sm"></div>
            <span className="text-sm text-gray-600">Male</span>
          </div>
          <p className="text-lg font-semibold text-gray-900 ml-5">{malePct}%</p>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 bg-purple-400 rounded-sm"></div>
            <span className="text-sm text-gray-600">Female</span>
          </div>
          <p className="text-lg font-semibold text-gray-900 ml-5">{femalePct}%</p>
        </div>
      </div>
    </div>
  );
};

export function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then(res => setData(res))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <div className="p-6 text-gray-500">Loading Dashboard...</div>;
  if (!data) return <div className="p-6 text-red-500">Failed to load Dashboard data.</div>;

  const stats = [
    { name: 'Total Patients', value: data.stats.totalPatients.toLocaleString(), change: '+2%', icon: Users, trend: 'up' },
    { name: 'Total Doctors', value: data.stats.totalDoctors.toLocaleString(), change: '+0%', icon: Stethoscope, trend: 'up' },
    { name: 'Appointments', value: data.stats.totalAppointments.toLocaleString(), change: '+5%', icon: Calendar, trend: 'up' },
    { name: 'Revenue', value: '$' + data.stats.totalRevenue.toLocaleString(), change: '+10%', icon: DollarSign, trend: 'up' },
  ];

  const recentAppointments = data.recentAppointments || [];
  const upcomingAppointments = data.upcomingAppointments || [];
  const doctorsAvailability = data.doctorsAvailability || [];

  const currentDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
  });

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      
      {/* 1. Welcome Header & Quick Actions */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Good Morning, Admin</h1>
          <p className="text-gray-500 mt-1">Here's what's happening with your healthcare system today.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="px-4 py-2 bg-white rounded-lg border border-gray-200 text-sm text-gray-600 shadow-sm flex items-center">
            <Calendar className="w-4 h-4 mr-2 text-gray-400" />
            {currentDate}
          </div>
          <Button variant="primary">
            <Plus className="w-4 h-4 mr-2" /> New Report
          </Button>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <Card className="bg-white">
        <CardContent className="p-2 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-sm font-medium text-gray-500 uppercase tracking-wider px-2 mr-2">Quick Actions</span>
              <Button variant="ghost" size="sm" className="flex-1 sm:flex-none justify-start">
                <UserPlus className="w-4 h-4 mr-2 text-blue-600" /> Add Patient
              </Button>
              <Button variant="ghost" size="sm" className="flex-1 sm:flex-none justify-start">
                <CalendarPlus className="w-4 h-4 mr-2 text-emerald-600" /> Book Appt
              </Button>
              <Button variant="ghost" size="sm" className="flex-1 sm:flex-none justify-start">
                <Stethoscope className="w-4 h-4 mr-2 text-indigo-600" /> Add Doctor
              </Button>
              <Button variant="ghost" size="sm" className="flex-1 sm:flex-none justify-start">
                <FileSignature className="w-4 h-4 mr-2 text-purple-600" /> Prescription
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.name} className="hover:shadow-md transition-shadow duration-200 group">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">{stat.name}</p>
                    <h3 className="text-3xl font-bold text-gray-900">{stat.value}</h3>
                  </div>
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors duration-200">
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <span className="flex items-center text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    {stat.change}
                  </span>
                  <span className="text-gray-400 ml-2">vs last month</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Grid Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 3. Appointment Overview Chart */}
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>Appointment Overview</CardTitle>
              <p className="text-sm text-gray-500 mt-1">Weekly appointment statistics</p>
            </div>
            <select className="text-sm border-gray-200 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 px-3 py-1.5 outline-none cursor-pointer">
              <option>This Week</option>
              <option>Last Week</option>
              <option>This Month</option>
            </select>
          </CardHeader>
          <CardContent className="flex-1">
            <BarChart data={data.chartData || []} />
          </CardContent>
        </Card>

        {/* 5. Patient Statistics */}
        <Card className="flex flex-col">
          <CardHeader className="pb-2">
            <CardTitle>Patient Statistics</CardTitle>
            <p className="text-sm text-gray-500 mt-1">Demographics and retention</p>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center">
            <DonutChart patientDemographics={data.patientDemographics} />
          </CardContent>
        </Card>
        
        {/* 4. Recent Appointments */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Appointments</CardTitle>
            <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-6 py-3 font-medium">Patient</th>
                  <th className="px-6 py-3 font-medium">Doctor</th>
                  <th className="px-6 py-3 font-medium">Date & Time</th>
                  <th className="px-6 py-3 font-medium">Type</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentAppointments.map((apt: any) => (
                  <tr key={apt.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{apt.patient}</td>
                    <td className="px-6 py-4 text-gray-600">{apt.doctor}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-gray-900">{apt.date}</span>
                        <span className="text-gray-500 text-xs flex items-center mt-1">
                          <Clock className="w-3 h-3 mr-1" /> {apt.time}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{apt.type}</td>
                    <td className="px-6 py-4">
                      <Badge variant={getStatusVariant(apt.status)}>{apt.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Right column for upcoming & availability */}
        <div className="space-y-6">
          {/* 6. Upcoming Appointments */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle>Upcoming</CardTitle>
              <Button variant="ghost" size="sm" className="p-1 h-8 w-8 rounded-full">
                <MoreVertical className="w-4 h-4 text-gray-500" />
              </Button>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="space-y-4">
                {upcomingAppointments.map((apt: any) => (
                  <div key={apt.id} className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100 cursor-pointer">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold flex-shrink-0">
                      {apt.patient.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{apt.patient}</p>
                      <p className="text-xs text-gray-500 truncate">{apt.type}</p>
                      <div className="flex items-center mt-1 text-xs text-gray-400 gap-2">
                        <span>{apt.doctor}</span>
                        <span>•</span>
                        <span className="flex items-center text-blue-600 font-medium">
                          <Clock className="w-3 h-3 mr-1" /> {apt.time}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 7. Doctors Availability */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle>Doctors Availability</CardTitle>
              <Button variant="ghost" size="sm" className="p-1 h-8 w-8 rounded-full">
                <MoreVertical className="w-4 h-4 text-gray-500" />
              </Button>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="space-y-4">
                {doctorsAvailability.map((doc: any) => (
                  <div key={doc.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                          <img 
                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(doc.name)}&background=f3f4f6&color=4b5563`} 
                            alt={doc.name} 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className={`absolute bottom-0 right-0 w-3 h-3 border-2 border-white rounded-full ${doc.online ? 'bg-emerald-500' : 'bg-gray-400'}`}></span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{doc.name}</p>
                        <p className="text-xs text-gray-500">{doc.specialty}</p>
                      </div>
                    </div>
                    <Badge variant={doc.status === 'Available' ? 'success' : doc.status === 'Busy' ? 'warning' : 'default'} className="text-[10px] px-2 py-0">
                      {doc.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
