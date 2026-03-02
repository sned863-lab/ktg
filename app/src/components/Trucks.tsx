import { useState, useMemo } from 'react';
import { 
  Truck, 
  Search, 
  Filter, 
  ArrowUpDown,
  CheckCircle,
  AlertTriangle,
  Wrench,
  Ban
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { Truck as TruckType } from '@/types';

interface TrucksProps {
  trucks: TruckType[];
  onUpdateStatus: (truckId: number, status: TruckType['status']) => void;
}

type SortField = 'number' | 'status' | 'ktg' | 'totalDowntime';
type SortOrder = 'asc' | 'desc';

const statusConfig = {
  'Available': { color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle, label: 'Available' },
  'In Maintenance': { color: 'bg-amber-100 text-amber-700 border-amber-200', icon: Wrench, label: 'In Maintenance' },
  'Out of Service': { color: 'bg-red-100 text-red-700 border-red-200', icon: Ban, label: 'Out of Service' },
  'Maintenance History': { color: 'bg-blue-100 text-blue-700 border-blue-200', icon: Truck, label: 'Maintenance History' },
  'Frequent Issues': { color: 'bg-orange-100 text-orange-700 border-orange-200', icon: AlertTriangle, label: 'Frequent Issues' },
};

export function Trucks({ trucks, onUpdateStatus }: TrucksProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('ktg');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  const filteredAndSortedTrucks = useMemo(() => {
    let result = [...trucks];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(t => 
        t.number.toLowerCase().includes(query) ||
        t.vin.toLowerCase().includes(query)
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter(t => t.status === statusFilter);
    }

    result.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'number':
          comparison = parseInt(a.number) - parseInt(b.number);
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        case 'ktg':
          comparison = a.ktg - b.ktg;
          break;
        case 'totalDowntime':
          comparison = a.totalDowntime - b.totalDowntime;
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [trucks, searchQuery, statusFilter, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const getKTGColor = (ktg: number) => {
    if (ktg >= 99) return 'text-green-600';
    if (ktg >= 95) return 'text-amber-600';
    return 'text-red-600';
  };

  // Summary stats
  const availableCount = trucks.filter(t => t.status === 'Available').length;
  const maintenanceCount = trucks.filter(t => t.status === 'In Maintenance').length;
  const avgKTG = (trucks.reduce((sum, t) => sum + t.ktg, 0) / trucks.length).toFixed(2);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">TRUCKS</h2>
          <p className="text-slate-500 mt-1">
            Manage your fleet and monitor technical availability
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Trucks</p>
                <p className="text-2xl font-bold text-slate-900">{trucks.length}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Truck className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Available</p>
                <p className="text-2xl font-bold text-green-600">{availableCount}</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">In Maintenance</p>
                <p className="text-2xl font-bold text-amber-600">{maintenanceCount}</p>
              </div>
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <Wrench className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Average KTG</p>
                <p className="text-2xl font-bold text-blue-600">{avgKTG}%</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search by number or VIN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Available">Available</SelectItem>
                <SelectItem value="In Maintenance">In Maintenance</SelectItem>
                <SelectItem value="Out of Service">Out of Service</SelectItem>
                <SelectItem value="Maintenance History">Maintenance History</SelectItem>
                <SelectItem value="Frequent Issues">Frequent Issues</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Trucks Table */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-y border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <button 
                      onClick={() => handleSort('number')}
                      className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wider"
                    >
                      Truck #
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">VIN</th>
                  <th className="px-4 py-3 text-left">
                    <button 
                      onClick={() => handleSort('status')}
                      className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wider"
                    >
                      Status
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left">
                    <button 
                      onClick={() => handleSort('ktg')}
                      className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wider"
                    >
                      KTG
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left">
                    <button 
                      onClick={() => handleSort('totalDowntime')}
                      className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wider"
                    >
                      Downtime
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredAndSortedTrucks.map((truck) => {
                  const StatusIcon = statusConfig[truck.status]?.icon || Truck;
                  return (
                    <tr key={truck.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">{truck.number}</div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600 font-mono">{truck.vin}</td>
                      <td className="px-4 py-3">
                        <Badge 
                          variant="outline"
                          className={`${statusConfig[truck.status]?.color}`}
                        >
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {truck.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${getKTGColor(truck.ktg)}`}>
                            {truck.ktg}%
                          </span>
                          <Progress value={truck.ktg} className="w-16 h-1.5" />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {truck.totalDowntime.toFixed(1)} hours
                      </td>
                      <td className="px-4 py-3">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm">
                              Details
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Truck {truck.number} Details</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 pt-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <div className="text-sm text-slate-500">VIN</div>
                                  <div className="font-medium font-mono">{truck.vin}</div>
                                </div>
                                <div>
                                  <div className="text-sm text-slate-500">Status</div>
                                  <Badge 
                                    variant="outline"
                                    className={`${statusConfig[truck.status]?.color} mt-1`}
                                  >
                                    {truck.status}
                                  </Badge>
                                </div>
                              </div>
                              <div>
                                <div className="text-sm text-slate-500 mb-1">Technical Availability (KTG)</div>
                                <div className="flex items-center gap-2">
                                  <Progress value={truck.ktg} className="flex-1" />
                                  <span className={`font-medium ${getKTGColor(truck.ktg)}`}>
                                    {truck.ktg}%
                                  </span>
                                </div>
                              </div>
                              <div>
                                <div className="text-sm text-slate-500">Total Downtime</div>
                                <div className="font-medium">{truck.totalDowntime.toFixed(1)} hours</div>
                              </div>
                              <div>
                                <div className="text-sm text-slate-500 mb-2">Update Status</div>
                                <div className="flex flex-wrap gap-2">
                                  {Object.entries(statusConfig).map(([status, config]) => (
                                    <Button
                                      key={status}
                                      variant={truck.status === status ? 'default' : 'outline'}
                                      size="sm"
                                      onClick={() => onUpdateStatus(truck.id, status as TruckType['status'])}
                                    >
                                      <config.icon className="w-3 h-3 mr-1" />
                                      {config.label}
                                    </Button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredAndSortedTrucks.length === 0 && (
            <div className="p-8 text-center text-slate-500">
              No trucks found matching your criteria
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
