import { useState } from 'react';
import { Toaster, toast } from 'sonner';
import { Layout } from '@/components/Layout';
import { Dashboard } from '@/components/Dashboard';
import { Trucks } from '@/components/Trucks';
import { DowntimeLog } from '@/components/DowntimeLog';
import { Analytics } from '@/components/Analytics';
import { useData } from '@/hooks/useData';
import { exportToExcel } from '@/utils/export';
import type { Truck } from '@/types';
import './App.css';

type Page = 'dashboard' | 'trucks' | 'downtime' | 'analytics';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const { 
    data, 
    summary, 
    analytics, 
    loading, 
    error,
    addRecord,
    updateRecord,
    deleteRecord,
    updateTruckStatus
  } = useData();

  const handleExport = () => {
    if (data) {
      try {
        exportToExcel(data.records, data.trucks, data.categories);
        toast.success('Excel file exported successfully!');
      } catch (err) {
        toast.error('Failed to export Excel file');
        console.error(err);
      }
    }
  };

  const handleAddRecord = (record: Parameters<typeof addRecord>[0]) => {
    addRecord(record);
    toast.success('Downtime record added successfully!');
  };

  const handleUpdateRecord = (id: number, updates: Parameters<typeof updateRecord>[1]) => {
    updateRecord(id, updates);
    toast.success('Record updated successfully!');
  };

  const handleDeleteRecord = (id: number) => {
    deleteRecord(id);
    toast.success('Record deleted successfully!');
  };

  const handleUpdateTruckStatus = (truckId: number, status: Truck['status']) => {
    updateTruckStatus(truckId, status);
    toast.success('Truck status updated!');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-500">Loading KTG Tracker...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️ Error Loading Data</div>
          <p className="text-slate-500">{error || 'Failed to load application data'}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard summary={summary} analytics={analytics} records={data.records} trucks={data.trucks} />;
      case 'trucks':
        return <Trucks trucks={data.trucks} onUpdateStatus={handleUpdateTruckStatus} />;
      case 'downtime':
        return (
          <DowntimeLog 
            records={data.records}
            trucks={data.trucks}
            categories={data.categories}
            months={data.months}
            onAdd={handleAddRecord}
            onUpdate={handleUpdateRecord}
            onDelete={handleDeleteRecord}
          />
        );
      case 'analytics':
        return (
          <Analytics 
            analytics={analytics} 
            records={data.records}
            trucks={data.trucks}
            months={data.months}
            categories={data.categories}
          />
        );
      default:
        return <Dashboard summary={summary} analytics={analytics} records={data.records} trucks={data.trucks} />;
    }
  };

  return (
    <>
      <Toaster position="top-right" richColors />
      <Layout 
        currentPage={currentPage} 
        onPageChange={(page) => setCurrentPage(page as Page)}
        onExport={handleExport}
      >
        {renderPage()}
      </Layout>
    </>
  );
}

export default App;
