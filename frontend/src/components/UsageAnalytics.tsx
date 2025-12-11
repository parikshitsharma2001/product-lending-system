// src/components/UsageAnalytics.tsx
import React, { useEffect, useState } from 'react';
import { apiCall } from '../api/apiClient';

type TopRequestedItem = {
  equipment_name?: string;
  total_units_borrowed?: number;
  equipment_id?: number;
};

export default function UsageAnalytics({ token }: { token: string | null}) {
  const [topRequested, setTopRequested] = useState<TopRequestedItem[]>([]);

  const fetchAnalytics = async () => {
    try {
      const data = await apiCall<TopRequestedItem[]>('/analytics/usage/top-requested', 'GET', undefined, token);
      setTopRequested(data || []);
    } catch (err) {
      console.warn('analytics fetch failed', err);
      setTopRequested([]);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm">
      <h2 className="text-xl font-semibold mb-4">Usage Analytics</h2>
      {topRequested.length === 0 ? (
        <div className="text-sm text-gray-500">No data available.</div>
      ) : (
        <ul className="space-y-2">
          {topRequested.map((t, idx) => (
            <li key={t.equipment_name ?? idx} className="flex justify-between text-sm">
              <span>{t.equipment_name ?? `Equipment #${t.equipment_id ?? 'N/A'}`}</span>
              <span className="font-semibold">{t.total_units_borrowed ?? 0}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
