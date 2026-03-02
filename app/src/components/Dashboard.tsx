import { useEffect, useState } from 'react';
import { 
  Truck, 
  Clock, 
  AlertTriangle, 
  TrendingUp,
  Calendar,
  Wrench,
  MoreHorizontal,
  ChevronUp,
  ChevronDown,
  Filter
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Summary, Analytics, DowntimeRecord, Truck as TruckType } from '@/types';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface DashboardProps {
  summary: Summary | null;
  analytics: Analytics | null;
  records: DowntimeRecord[];
  trucks: TruckType[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'];

export function Dashboard({ summary, analytics, records, trucks }: DashboardProps) {
  const [mounted, setMounted] = useState(false);
  const [showIssuesDialog, setShowIssuesDialog] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Get trucks with issues (low KTG or high downtime)
  const trucksWithIssues = trucks
    .filter(t => t.ktg < 99 || t.totalDowntime > 20)
    .sort((a, b) => a.ktg - b.ktg);

  if (!summary || !analytics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Get recent records for the table
  const recentRecords = [...records]
    .sort((a, b) => b.id - a.id)
    .slice(0, 10);

  const statusColors: Record<string, string> = {
    'Completed': 'bg-green-100 text-green-700 border-green-200',
    'In Progress': 'bg-amber-100 text-amber-700 border-amber-200',
    'Pending': 'bg-slate-100 text-slate-700 border-slate-200'
  };

  const truckStatusColors: Record<string, string> = {
    'Available': 'bg-green-100 text-green-700 border-green-200',
    'In Maintenance': 'bg-amber-100 text-amber-700 border-amber-200',
    'Out of Service': 'bg-red-100 text-red-700 border-red-200',
    'Maintenance History': 'bg-blue-100 text-blue-700 border-blue-200',
    'Frequent Issues': 'bg-orange-100 text-orange-700 border-orange-200'
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">DASHBOARD</h2>
          <p className="text-slate-500 mt-1">
            Overview of your fleet's technical availability and downtime statistics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Calendar className="w-4 h-4" />
            This Year
            <ChevronDown className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Trucks */}
        <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-50 to-white">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Total Trucks</p>
                <h3 className="text-3xl font-bold text-slate-900 mt-2">{summary.totalTrucks}</h3>
                <div className="flex items-center gap-1 mt-2">
                  <span className="text-xs text-green-600 font-medium flex items-center">
                    <ChevronUp className="w-3 h-3" />
                    100%
                  </span>
                  <span className="text-xs text-slate-400">available</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Truck className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Average KTG */}
        <Card className="border-0 shadow-sm bg-gradient-to-br from-green-50 to-white">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Average KTG</p>
                <h3 className="text-3xl font-bold text-slate-900 mt-2">{summary.averageKTG}%</h3>
                <div className="flex items-center gap-1 mt-2">
                  <span className="text-xs text-green-600 font-medium flex items-center">
                    <ChevronUp className="w-3 h-3" />
                    +0.2%
                  </span>
                  <span className="text-xs text-slate-400">vs last month</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <Progress value={summary.averageKTG} className="mt-4 h-2" />
          </CardContent>
        </Card>

        {/* Total Downtime */}
        <Card className="border-0 shadow-sm bg-gradient-to-br from-amber-50 to-white">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Total Downtime</p>
                <h3 className="text-3xl font-bold text-slate-900 mt-2">{summary.totalDowntimeHours.toFixed(1)}h</h3>
                <div className="flex items-center gap-1 mt-2">
                  <span className="text-xs text-amber-600 font-medium flex items-center">
                    <ChevronDown className="w-3 h-3" />
                    12%
                  </span>
                  <span className="text-xs text-slate-400">vs last month</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Trucks with Issues - Clickable */}
        <Card 
          className="border-0 shadow-sm bg-gradient-to-br from-red-50 to-white cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setShowIssuesDialog(true)}
        >
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Trucks with Issues</p>
                <h3 className="text-3xl font-bold text-slate-900 mt-2">{summary.trucksWithIssues}</h3>
                <div className="flex items-center gap-1 mt-2">
                  <span className="text-xs text-red-600 font-medium flex items-center">
                    <AlertTriangle className="w-3 h-3" />
                    Click to view
                  </span>
                </div>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <Wrench className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trucks with Issues Dialog */}
      <Dialog open={showIssuesDialog} onOpenChange={setShowIssuesDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                Trucks with Issues ({trucksWithIssues.length})
              </DialogTitle>
            </div>
            <p className="text-sm text-slate-500">Trucks with KTG &lt; 99% or downtime &gt; 20 hours</p>
          </DialogHeader>
          <div className="mt-4">
            {trucksWithIssues.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Truck className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-lg font-medium">All trucks are operating normally!</p>
                <p className="text-sm">No trucks with issues found.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-y border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Truck #</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">VIN</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">KTG</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Downtime</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Priority</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {trucksWithIssues.map((truck) => (
                      <tr key={truck.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 text-sm font-medium text-slate-900">{truck.number}</td>
                        <td className="px-4 py-3 text-sm text-slate-600 font-mono">{truck.vin}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className={`${truckStatusColors[truck.status]} text-xs`}>
                            {truck.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className={`font-medium ${truck.ktg >= 99 ? 'text-green-600' : truck.ktg >= 95 ? 'text-amber-600' : 'text-red-600'}`}>
                              {truck.ktg}%
                            </span>
                            <div className="w-16 bg-slate-200 rounded-full h-1.5">
                              <div 
                                className={`h-1.5 rounded-full ${truck.ktg >= 99 ? 'bg-green-500' : truck.ktg >= 95 ? 'bg-amber-500' : 'bg-red-500'}`}
                                style={{ width: `${truck.ktg}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">{truck.totalDowntime.toFixed(1)} hours</td>
                        <td className="px-4 py-3">
                          <Badge className={
                            truck.ktg < 95 ? 'bg-red-500 text-white' :
                            truck.ktg < 99 ? 'bg-amber-500 text-white' :
                            'bg-green-500 text-white'
                          }>
                            {truck.ktg < 95 ? 'High' : truck.ktg < 99 ? 'Medium' : 'Low'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Downtime by Month */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Downtime by Month</h3>
              <Button variant="ghost" size="icon">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {mounted && (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={analytics.downtimeByMonth}>
                  <defs>
                    <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    interval={0}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="hours" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorHours)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Downtime by Category */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Downtime by Category</h3>
              <Button variant="ghost" size="icon">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {mounted && (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={analytics.categoryDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {analytics.categoryDistribution.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
            <div className="flex flex-wrap gap-2 mt-2 justify-center">
              {analytics.categoryDistribution.slice(0, 4).map((cat, idx) => (
                <div key={cat.name} className="flex items-center gap-1 text-xs">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  <span className="truncate max-w-[80px]">{cat.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Downtime Records Table */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Recent Downtime Records</h3>
              <p className="text-sm text-slate-500 mt-1">Latest maintenance and downtime incidents</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="gap-2">
                <Filter className="w-4 h-4" />
                Filter
              </Button>
              <Button variant="outline" size="sm">View All</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-y border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Record ID</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Dump Truck #</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Downtime Category</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Start Time</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">End Time</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Duration (hrs)</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {recentRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-slate-900">#{record.id}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{record.date}</td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-900">{record.truck}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      <span className="truncate max-w-[150px] block">{record.category}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      <span className="truncate max-w-[200px] block">{record.description}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{record.startTime}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{record.endTime}</td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-900">{record.duration.toFixed(1)}</td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={`${statusColors[record.status]} text-xs`}>
                        {record.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      <span className="truncate max-w-[150px] block">{record.notes}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
