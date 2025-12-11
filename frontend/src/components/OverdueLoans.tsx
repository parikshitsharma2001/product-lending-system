import React, { useEffect, useState } from 'react';
import { apiCall } from '../api/apiClient';
import { AlertCircle } from 'lucide-react';

 type OverdueItem = {
  request_id?: number;
  equipment_name?: string;
  borrower_name?: string;
  requester_email?: string;
  expected_return_date?: string;
};

export default function OverdueLoans({ token }: { token: string | null }) {
  const [overdue, setOverdue] = useState<OverdueItem[]>([]);

  const fetchOverdue = async () => {
    try {
      const data = await apiCall<OverdueItem[]>('/lending/overdue', 'GET', undefined, token);
      setOverdue(data || []);
    } catch (err) {
      console.warn('no overdue endpoint or error', err);
      setOverdue([]);
    }
  };

  useEffect(() => {
    fetchOverdue();
  }, []);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <AlertCircle className="h-5 w-5 text-red-600" /> Due Date Tracking
      </h2>

      {overdue.length === 0 ? (
        <div className="text-sm text-gray-500 mt-2">No overdue loans.</div>
      ) : (
        <div className="space-y-2">
          {overdue.map((o, idx) => (
            <div key={o.request_id ?? idx} className="p-2 border rounded flex justify-between items-center">
              <div className="text-sm">
                <div className="font-medium">{o.equipment_name ?? `Equipment #${o.request_id ?? 'N/A'}`}</div>
                <div className="text-xs text-gray-500">
                  Borrower: {o.borrower_name ?? o.requester_email ?? 'Unknown'} • Due:{' '}
                  {o.expected_return_date ?? 'N/A'}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200">
                  Send Notification
                </button>
                <div className="text-sm text-red-600 font-semibold">Overdue</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
