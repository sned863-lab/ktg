import { useState, useEffect, useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Truck as TruckIcon,
  Download,
  MoreHorizontal,
  Filter,
  Search,
  Activity
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Analytics as AnalyticsType, DowntimeRecord, Truck } from '@/types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  ComposedChart,
  Line,
  ReferenceLine
} from 'recharts';

interface AnalyticsProps {
  analytics: AnalyticsType | null;
  records: DowntimeRecord[];
  trucks: Truck[];
  months: string[];
  categories: { name: string; description: string }[];
}

const COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', 
  '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
];

const statusColors: Record<string, string> = {
  'Completed': 'bg-green-100 text-green-700 border-green-200',
  'In Progress': 'bg-amber-100 text-amber-700 border-amber-200',
  'Pending': 'bg-slate-100 text-slate-700 border-slate-200'
};

export function Analytics({ analytics, records, trucks, months, categories }: AnalyticsProps) {
  const [mounted, setMounted] = useState(false);
  
  // Filter states
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTruck, setSelectedTruck] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  // Calculate KTG (Technical Availability) by month
  const ktgByMonth = useMemo(() => {
    const hoursInMonth = 720; // 24 hours * 30 days
    return months.map(month => {
      const monthRecords = records.filter(r => r.month === month);
      const totalDowntime = monthRecords.reduce((sum, r) => sum + r.duration, 0);
      const ktg = ((hoursInMonth - totalDowntime) / hoursInMonth * 100);
      return {
        month,
        ktg: Math.max(0, Math.round(ktg * 100) / 100),
        downtime: totalDowntime,
        incidents: monthRecords.length
      };
    });
  }, [records, months]);

  // Annual KTG
  const annualKTG = useMemo(() => {
    const hoursInYear = 720 * 12;
    const totalDowntime = records.reduce((sum, r) => sum + r.duration, 0);
    return ((hoursInYear - totalDowntime) / hoursInYear * 100).toFixed(2);
  }, [records]);

  // Average KTG
  const avgKTG = useMemo(() => {
    const total = ktgByMonth.reduce((sum, m) => sum + m.ktg, 0);
    return (total / ktgByMonth.length).toFixed(2);
  }, [ktgByMonth]);

  // Filtered records for detailed analysis
  const filteredRecords = useMemo(() => {
    let result = [...records];
    
    if (selectedMonth !== 'all') {
      result = result.filter(r => r.month === selectedMonth);
    }
    
    if (selectedCategory !== 'all') {
      result = result.filter(r => r.category === selectedCategory);
    }
    
    if (selectedTruck !== 'all') {
      result = result.filter(r => r.truck === selectedTruck);
    }
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(r => 
        r.truck.toLowerCase().includes(query) ||
        r.category.toLowerCase().includes(query) ||
        r.description.toLowerCase().includes(query)
      );
    }
    
    return result.sort((a, b) => b.id - a.id);
  }, [records, selectedMonth, selectedCategory, selectedTruck, searchQuery]);

  // Downtime summary for filtered data
  const filteredSummary = useMemo(() => {
    const totalHours = filteredRecords.reduce((sum, r) => sum + r.duration, 0);
    const byTruck: Record<string, { hours: number; incidents: number }> = {};
    const byCategory: Record<string, { hours: number; incidents: number }> = {};
    
    filteredRecords.forEach(r => {
      if (!byTruck[r.truck]) byTruck[r.truck] = { hours: 0, incidents: 0 };
      if (!byCategory[r.category]) byCategory[r.category] = { hours: 0, incidents: 0 };
      
      byTruck[r.truck].hours += r.duration;
      byTruck[r.truck].incidents += 1;
      byCategory[r.category].hours += r.duration;
      byCategory[r.category].incidents += 1;
    });
    
    return { totalHours, byTruck, byCategory };
  }, [filteredRecords]);

  // Chart data for filtered view
  const downtimeByTruckChart = useMemo(() => {
    return Object.entries(filteredSummary.byTruck)
      .map(([truck, data]) => ({ truck, hours: data.hours, incidents: data.incidents }))
      .sort((a, b) => b.hours - a.hours)
      .slice(0, 15);
  }, [filteredSummary]);

  const downtimeByCategoryChart = useMemo(() => {
    return Object.entries(filteredSummary.byCategory)
      .map(([category, data]) => ({ category, hours: data.hours, incidents: data.incidents }))
      .sort((a, b) => b.hours - a.hours);
  }, [filteredSummary]);

  if (!analytics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const monthData = analytics.downtimeByMonth;
  const truckData = analytics.downtimeByTruck.slice(0, 15);
  const totalHours = analytics.downtimeByCategory.reduce((sum, c) => sum + c.hours, 0);
  const topTruck = truckData[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">ANALYTICS</h2>
          <p className="text-slate-500 mt-1">
            Technical availability and downtime analysis
          </p>
        </div>
        <Button variant="outline" size="sm" className="gap-2">
          <Download className="w-4 h-4" />
          Export Report
        </Button>
      </div>

      {/* KTG Overview Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-50 to-white">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">Annual KTG</p>
                <p className="text-3xl font-bold text-slate-900">{annualKTG}%</p>
                <p className="text-xs text-slate-400 mt-1">Technical availability</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Activity className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-green-50 to-white">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">Average Monthly KTG</p>
                <p className="text-3xl font-bold text-slate-900">{avgKTG}%</p>
                <p className="text-xs text-slate-400 mt-1">Per month average</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-amber-50 to-white">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Downtime</p>
                <p className="text-3xl font-bold text-slate-900">{totalHours.toFixed(1)}h</p>
                <p className="text-xs text-slate-400 mt-1">Across all categories</p>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-red-50 to-white">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">Most Affected</p>
                <p className="text-2xl font-bold text-slate-900">{topTruck?.truck}</p>
                <p className="text-xs text-slate-400 mt-1">{topTruck?.hours.toFixed(1)} hours</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <TruckIcon className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="ktg" className="space-y-4">
        <TabsList className="bg-white border border-slate-200 p-1">
          <TabsTrigger value="ktg" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Technical Availability (KTG)
          </TabsTrigger>
          <TabsTrigger value="downtime" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Downtime Analysis
          </TabsTrigger>
          <TabsTrigger value="detailed" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Detailed Analysis
          </TabsTrigger>
        </TabsList>

        {/* KTG Tab */}
        <TabsContent value="ktg" className="space-y-4">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">KTG by Month</h3>
                  <p className="text-sm text-slate-500">Technical availability coefficient per month</p>
                </div>
                <Button variant="ghost" size="icon">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {mounted && (
                <ResponsiveContainer width="100%" height={350}>
                  <ComposedChart data={ktgByMonth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis 
                      dataKey="month" 
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      yAxisId="left"
                      domain={[90, 100]}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <YAxis 
                      yAxisId="right"
                      orientation="right"
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                      }}
                      formatter={(value: number, name: string) => {
                        if (name === 'ktg') return [`${value}%`, 'KTG'];
                        return [`${value}h`, 'Downtime'];
                      }}
                    />
                    <ReferenceLine yAxisId="left" y={95} stroke="#ef4444" strokeDasharray="3 3" label="Min Target" />
                    <Bar yAxisId="right" dataKey="downtime" fill="#f59e0b" radius={[4, 4, 0, 0]} opacity={0.6} />
                    <Line yAxisId="left" type="monotone" dataKey="ktg" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 4 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <h3 className="text-lg font-semibold text-slate-900">Monthly KTG Summary</h3>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-y border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Month</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">KTG (%)</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Downtime (hrs)</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Incidents</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {ktgByMonth.map((month) => (
                      <tr key={month.month} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 text-sm font-medium text-slate-900">{month.month}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className={`font-medium ${month.ktg >= 99 ? 'text-green-600' : month.ktg >= 95 ? 'text-amber-600' : 'text-red-600'}`}>
                              {month.ktg}%
                            </span>
                            <div className="w-16 bg-slate-200 rounded-full h-1.5">
                              <div 
                                className={`h-1.5 rounded-full ${month.ktg >= 99 ? 'bg-green-500' : month.ktg >= 95 ? 'bg-amber-500' : 'bg-red-500'}`}
                                style={{ width: `${month.ktg}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">{month.downtime.toFixed(1)}h</td>
                        <td className="px-4 py-3 text-sm text-slate-600">{month.incidents}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className={
                            month.ktg >= 99 ? 'bg-green-100 text-green-700 border-green-200' :
                            month.ktg >= 95 ? 'bg-amber-100 text-amber-700 border-amber-200' :
                            'bg-red-100 text-red-700 border-red-200'
                          }>
                            {month.ktg >= 99 ? 'Excellent' : month.ktg >= 95 ? 'Good' : 'Attention'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Downtime Analysis Tab */}
        <TabsContent value="downtime" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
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
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={monthData}>
                      <defs>
                        <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
                      <Area type="monotone" dataKey="hours" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorHours)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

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
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={analytics.categoryDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {analytics.categoryDistribution.map((_entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
                <div className="flex flex-wrap gap-2 mt-4 justify-center">
                  {analytics.categoryDistribution.slice(0, 5).map((cat, idx) => (
                    <div key={cat.name} className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span className="text-xs text-slate-600 truncate max-w-[80px]">{cat.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <h3 className="text-lg font-semibold text-slate-900">Top Trucks by Downtime</h3>
            </CardHeader>
            <CardContent>
              {mounted && (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={truckData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="truck" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
                    <Bar dataKey="hours" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Detailed Analysis Tab */}
        <TabsContent value="detailed" className="space-y-4">
          {/* Filters */}
          <Card className="border-0 shadow-sm bg-slate-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="w-4 h-4 text-slate-500" />
                <span className="text-sm font-medium text-slate-700">Filter Analysis</span>
              </div>
              <div className="grid gap-4 md:grid-cols-4">
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Month</label>
                  <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Months" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Months</SelectItem>
                      {months.map(m => (
                        <SelectItem key={m} value={m}>{m}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Category</label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map(c => (
                        <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Truck</label>
                  <Select value={selectedTruck} onValueChange={setSelectedTruck}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Trucks" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Trucks</SelectItem>
                      {trucks.map(t => (
                        <SelectItem key={t.id} value={`DT-${t.number}`}>DT-{t.number}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Filtered Summary */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-sm text-slate-500">Filtered Records</p>
                <p className="text-2xl font-bold text-slate-900">{filteredRecords.length}</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-sm text-slate-500">Total Downtime</p>
                <p className="text-2xl font-bold text-slate-900">{filteredSummary.totalHours.toFixed(1)}h</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-sm text-slate-500">Affected Trucks</p>
                <p className="text-2xl font-bold text-slate-900">{Object.keys(filteredSummary.byTruck).length}</p>
              </CardContent>
            </Card>
          </div>

          {/* Filtered Charts */}
          {filteredRecords.length > 0 && (
            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-2">
                  <h3 className="text-lg font-semibold text-slate-900">Downtime by Truck (Filtered)</h3>
                </CardHeader>
                <CardContent>
                  {mounted && (
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={downtimeByTruckChart}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="truck" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
                        <Bar dataKey="hours" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-2">
                  <h3 className="text-lg font-semibold text-slate-900">Downtime by Category (Filtered)</h3>
                </CardHeader>
                <CardContent>
                  {mounted && (
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={downtimeByCategoryChart} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
                        <YAxis dataKey="category" type="category" width={120} tick={{ fontSize: 10, fill: '#64748b' }} />
                        <Tooltip contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
                        <Bar dataKey="hours" fill="#10b981" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Detailed Records Table */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Detailed Downtime Records</h3>
                  <p className="text-sm text-slate-500">
                    {selectedMonth !== 'all' ? `${selectedMonth} - ` : ''}
                    {selectedCategory !== 'all' ? `${selectedCategory} - ` : ''}
                    {selectedTruck !== 'all' ? `${selectedTruck} - ` : ''}
                    Showing which trucks were idle, when, why, and for how long
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-y border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Month</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Truck #</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Start</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">End</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Duration</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredRecords.slice(0, 50).map((record) => (
                      <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 text-sm text-slate-600">{record.month}</td>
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
                        <td className="px-4 py-3 text-sm font-medium text-slate-900">{record.duration.toFixed(1)}h</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className={`${statusColors[record.status]} text-xs`}>
                            {record.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filteredRecords.length === 0 && (
                <div className="p-8 text-center text-slate-500">
                  No records found matching your filters
                </div>
              )}
              {filteredRecords.length > 50 && (
                <div className="p-4 text-center text-sm text-slate-500">
                  Showing first 50 of {filteredRecords.length} records. Refine filters to see more.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Status Distribution */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <h3 className="text-lg font-semibold text-slate-900">Records by Status</h3>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {analytics.recordsByStatus.map((status) => (
              <div key={status.status} className="p-4 bg-slate-50 rounded-lg">
                <div className="text-sm text-slate-500">{status.status}</div>
                <div className="text-3xl font-bold text-slate-900 mt-1">{status.count}</div>
                <div className="text-sm text-slate-400 mt-1">
                  {((status.count / analytics.recordsByStatus.reduce((a, b) => a + b.count, 0)) * 100).toFixed(0)}% of records
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
