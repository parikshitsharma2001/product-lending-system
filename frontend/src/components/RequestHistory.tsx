import React, { useEffect, useState } from 'react';
import { apiCall } from '../api/apiClient';
import { Loader2 } from 'lucide-react';

type RequestItem = {
    equipment_id: number;
    equipment_name?: string;
    quantity: number;
    expected_return_date: string | null;
    request_id: number;
    requester_id: number;
    request_date: string;
    status: string;
    borrow_date?: string | null;
    requester_name?: string;
};

export default function RequestHistory({ token }: { token: string | null }) {
    const [requests, setRequests] = useState<RequestItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchRequests = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await apiCall<RequestItem[]>('/lending', 'GET', undefined, token);
            setRequests(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('fetch request history', err);
            setError('Failed to load request history');
            setRequests([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const formatDate = (iso?: string | null) => {
        if (!iso) return 'N/A';
        try {
            const d = new Date(iso);
            return d.toLocaleString(); // uses user's locale; adjust if you prefer a specific format
        } catch {
            return iso;
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Request History</h2>
                <div>
                    <button
                        onClick={fetchRequests}
                        className="text-sm px-3 py-1 bg-gray-100 rounded hover:bg-gray-200"
                        aria-label="Refresh request history"
                    >
                        Refresh
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="flex items-center gap-2 text-gray-500">
                    <Loader2 className="animate-spin" /> Loading...
                </div>
            ) : error ? (
                <div className="text-sm text-red-600">{error}</div>
            ) : requests.length === 0 ? (
                <div className="text-sm text-gray-500">No request history found.</div>
            ) : (
                <div className="space-y-3">
                    {requests.map((r) => (
                        <div key={r.request_id} className="p-3 border rounded flex flex-col md:flex-row md:items-center md:justify-between">
                            <div className="text-sm">
                                <div className="font-medium">Request #{r.request_id} — {r.equipment_name ?? `Equipment #${r.equipment_id}`}</div>
                                <div className="text-xs text-gray-500">
                                    Requested by: {r.requester_name ?? `User #${r.requester_id}`} • Qty: {r.quantity} • Status: <span className={
                                        r.status === 'Issued' ? 'text-green-600 font-semibold' :
                                            r.status === 'Pending' ? 'text-yellow-600 font-semibold' :
                                                r.status === 'Rejected' ? 'text-red-600 font-semibold' :
                                                    'text-gray-700 font-semibold'
                                    }>{r.status}</span>
                                </div>
                            </div>

                            <div className="mt-2 md:mt-0 text-sm text-gray-500 text-right">
                                <div>Requested: {formatDate(r.request_date)}</div>
                                <div>Expected return: {r.expected_return_date ? formatDate(r.expected_return_date) : 'N/A'}</div>
                                <div>Borrow date: {r.borrow_date ? formatDate(r.borrow_date) : 'N/A'}</div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
