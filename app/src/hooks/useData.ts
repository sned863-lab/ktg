import { useState, useEffect, useCallback } from 'react';
import type { AppData, Truck, DowntimeRecord, Summary, Analytics } from '@/types';

export function useData() {
  const [data, setData] = useState<AppData | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Load main data
      const dataRes = await fetch('/data/downtime_data.json');
      const dataJson: AppData = await dataRes.json();
      
      // Load summary
      const summaryRes = await fetch('/data/summary.json');
      const summaryJson: Summary = await summaryRes.json();
      
      // Load analytics
      const analyticsRes = await fetch('/data/analytics.json');
      const analyticsJson: Analytics = await analyticsRes.json();
      
      setData(dataJson);
      setSummary(summaryJson);
      setAnalytics(analyticsJson);
      setError(null);
    } catch (err) {
      setError('Failed to load data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addRecord = useCallback((record: Omit<DowntimeRecord, 'id'>) => {
    setData(prev => {
      if (!prev) return prev;
      const newId = Math.max(...prev.records.map(r => r.id), 0) + 1;
      const newRecord = { ...record, id: newId };
      return {
        ...prev,
        records: [...prev.records, newRecord]
      };
    });
  }, []);

  const updateRecord = useCallback((id: number, updates: Partial<DowntimeRecord>) => {
    setData(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        records: prev.records.map(r => r.id === id ? { ...r, ...updates } : r)
      };
    });
  }, []);

  const deleteRecord = useCallback((id: number) => {
    setData(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        records: prev.records.filter(r => r.id !== id)
      };
    });
  }, []);

  const updateTruckStatus = useCallback((truckId: number, status: Truck['status']) => {
    setData(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        trucks: prev.trucks.map(t => t.id === truckId ? { ...t, status } : t)
      };
    });
  }, []);

  const getTruckByNumber = useCallback((number: string): Truck | undefined => {
    return data?.trucks.find(t => t.number === number);
  }, [data]);

  const getRecordsByTruck = useCallback((truckNumber: string): DowntimeRecord[] => {
    return data?.records.filter(r => r.truck === `DT-${truckNumber}`) || [];
  }, [data]);

  const getRecordsByCategory = useCallback((category: string): DowntimeRecord[] => {
    return data?.records.filter(r => r.category === category) || [];
  }, [data]);

  return {
    data,
    summary,
    analytics,
    loading,
    error,
    addRecord,
    updateRecord,
    deleteRecord,
    updateTruckStatus,
    getTruckByNumber,
    getRecordsByTruck,
    getRecordsByCategory,
    refreshData: loadData
  };
}
