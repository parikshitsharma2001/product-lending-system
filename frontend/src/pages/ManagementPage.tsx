import React, { JSX, useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiCall } from "../api/apiClient";
import { UserPlus, Settings, ChartBar, ListChecks, RotateCcw, RefreshCw, Plus, Loader2 } from "lucide-react";

/* ----------------------------- Types ------------------------------ */
type User = {
  user_id: number;
  username: string;
  full_name?: string | null;
  role?: string;
  email?: string | null;
};

type Equipment = {
  equipment_id: number;
  name: string;
  category_id?: number | null;
  total_quantity?: number | null;
  available_quantity?: number | null;
};

type RequestItem = {
  request_id: number;
  equipment_id: number;
  equipment_name?: string | null;
  requester_id: number;
  requester_name?: string | null;
  quantity: number;
  status: string;
  request_date: string;
  expected_return_date?: string | null;
  borrow_date?: string | null;
};

/* --------------------------- Helper UI ---------------------------- */
const Tab: React.FC<{
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-t-lg border-b-2 ${
      active ? "border-indigo-600 bg-white font-semibold" : "border-transparent text-gray-600"
    }`}
  >
    {children}
  </button>
);

const SmallBtn: React.FC<{
  onClick?: () => void;
  children?: React.ReactNode;
  tone?: "primary" | "danger" | "muted";
}> = ({ onClick, children, tone = "primary" }) => {
  const base = "px-3 py-1 rounded text-sm font-medium";
  const cls =
    tone === "primary"
      ? "bg-indigo-600 text-white hover:bg-indigo-700"
      : tone === "danger"
      ? "bg-red-600 text-white hover:bg-red-700"
      : "bg-gray-100 text-gray-800 hover:bg-gray-200";
  return (
    <button onClick={onClick} className={`${base} ${cls}`}>
      {children}
    </button>
  );
};

/* -------------------------- Main Component ------------------------ */
export default function ManagementPage(): JSX.Element {
  const { token, userRole } = useAuth();

  // tabs
  const tabs = useMemo(() => ["Users", "Equipment", "Requests", "Analytics"] as const, []);
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Requests");

  // data
  const [users, setUsers] = useState<User[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [analytics, setAnalytics] = useState<{ equipment_name: string; total_units_borrowed: number }[]>(
    []
  );

  // loading & errors
  const [loading, setLoading] = useState(false);
  const [opLoading, setOpLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<number>(Date.now());

  /* --------------------------- Fetchers --------------------------- */
  const fetchAll = async () => {
    setLoading(true);
    setError(null);

    // local holders
    let u: User[] = [];
    let e: Equipment[] = [];
    let r: RequestItem[] = [];
    let a: { equipment_name: string; total_units_borrowed: number }[] = [];

    try {
      // users
      try {
        const resp = await apiCall<User[]>("/users", "GET", undefined, token);
        u = Array.isArray(resp) ? resp : [];
      } catch (err) {
        console.warn("users fetch failed", err);
      }

      // equipment
      try {
        const resp = await apiCall<Equipment[]>("/equipment", "GET", undefined, token);
        e = Array.isArray(resp) ? resp : [];
      } catch (err) {
        console.warn("equipment fetch failed", err);
      }

      // requests
      try {
        const resp = await apiCall<RequestItem[]>("/lending", "GET", undefined, token);
        r = Array.isArray(resp) ? resp : [];
      } catch (err) {
        console.warn("requests fetch failed", err);
      }

      // analytics (optional)
      try {
        const resp = await apiCall<{ equipment_name: string; total_units_borrowed: number }[]>(
          "/analytics/usage/top-requested",
          "GET",
          undefined,
          token
        );
        a = Array.isArray(resp) ? resp : [];
      } catch (err) {
        console.warn("analytics fetch failed", err);
      }

      // apply whatever we got
      setUsers(u);
      setEquipment(e);
      setRequests(r);
      setAnalytics(a);

      // if everything is empty and likely a permission/server issue, show message
      if (u.length === 0 && e.length === 0 && r.length === 0 && a.length === 0) {
        setError("Failed to load some resources. Check server or permissions.");
      } else {
        setError(null);
      }
    } catch (err) {
      console.error("unexpected error in fetchAll", err);
      setError("Unexpected error while loading data.");
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    // Only Admin/Staff can view; guard but let UI show unauthorized above.
    if (!userRole) return;
    // auto-load once
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userRole, lastRefresh]);

  /* --------------------------- Actions ---------------------------- */
  // Approve / Reject / Mark Returned for lending requests
  const actOnRequest = async (request_id: number, action: "approve" | "reject" | "return") => {
    setOpLoading(true);
    setError(null);

    // optimistic update (local)
    const prev = [...requests];
    setRequests((cur) =>
      cur.map((it) =>
        it.request_id === request_id
          ? { ...it, status: action === "approve" ? "Issued" : action === "reject" ? "Rejected" : "Returned" }
          : it
      )
    );

    try {
      if (action === "approve") {
        await apiCall(`/lending/request/${request_id}/approve`, "POST", undefined, token);
      } else if (action === "reject") {
        await apiCall(`/lending/request/${request_id}/reject`, "POST", undefined, token);
      } else {
        await apiCall(`/lending/request/${request_id}/return`, "POST", undefined, token);
      }
      // refresh requests and equipment/analytics quickly to reflect counts
      setLastRefresh(Date.now());
      // keep optimistic state as final (or rely on next fetch)
    } catch (err) {
      console.error("action failed", err);
      setRequests(prev); // rollback
      setError("Action failed, try again.");
    } finally {
      setOpLoading(false);
    }
  };

  // Create user (lightweight)
  const createUser = async (payload: { username: string; full_name?: string; role: string }) => {
    setOpLoading(true);
    try {
      await apiCall("/users", "POST", payload, token);
      setLastRefresh(Date.now());
    } catch (err) {
      console.error("create user", err);
      setError("Create user failed.");
    } finally {
      setOpLoading(false);
    }
  };

  // Create equipment (lightweight)
  const createEquipment = async (payload: { name: string; category_id?: number; total_quantity?: number }) => {
    setOpLoading(true);
    try {
      await apiCall("/equipment", "POST", payload, token);
      setLastRefresh(Date.now());
    } catch (err) {
      console.error("create equipment", err);
      setError("Create equipment failed.");
    } finally {
      setOpLoading(false);
    }
  };

  /* ---------------------------- UI Forms -------------------------- */
  const UsersPanel = () => {
    // small create form state
    const [username, setUsername] = useState("");
    const [fullNameInput, setFullNameInput] = useState("");
    const [role, setRole] = useState<"Student" | "Staff" | "Admin">("Student");

    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Users</h3>
          <div className="flex items-center gap-2">
            <SmallBtn onClick={() => setLastRefresh(Date.now())}>
              <RefreshCw className="inline-block mr-2 -mt-0.5" /> Refresh
            </SmallBtn>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="md:col-span-2">
            <div className="space-y-2">
              {users.length === 0 ? (
                <div className="text-sm text-gray-500">No users found.</div>
              ) : (
                users.map((u) => (
                  <div key={u.user_id} className="p-3 border rounded flex justify-between items-center">
                    <div>
                      <div className="font-medium">{u.full_name ?? u.username}</div>
                      <div className="text-xs text-gray-500">
                        {u.username} • {u.email ?? "no-email"} • <span className="capitalize">{u.role}</span>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">#{u.user_id}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="p-4 border rounded bg-white">
            <h4 className="font-medium mb-2">Create user</h4>
            <label className="block text-xs text-gray-600">Username</label>
            <input className="w-full p-2 border rounded mb-2" value={username} onChange={(e) => setUsername(e.target.value)} />
            <label className="block text-xs text-gray-600">Full name</label>
            <input className="w-full p-2 border rounded mb-2" value={fullNameInput} onChange={(e) => setFullNameInput(e.target.value)} />
            <label className="block text-xs text-gray-600">Role</label>
            <select className="w-full p-2 border rounded mb-4" value={role} onChange={(e) => setRole(e.target.value as any)}>
              <option>Student</option>
              <option>Staff</option>
              <option>Admin</option>
            </select>
            <SmallBtn
              onClick={() => {
                if (!username) return setError("username required");
                createUser({ username, full_name: fullNameInput || undefined, role });
                setUsername("");
                setFullNameInput("");
              }}
            >
              <Plus className="inline-block mr-2 -mt-0.5" />
              Create
            </SmallBtn>
          </div>
        </div>
      </div>
    );
  };

  const EquipmentPanel = () => {
    const [name, setName] = useState("");
    const [qty, setQty] = useState<number | "">("");
    const [category, setCategory] = useState<number | "">("");

    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Equipment</h3>
          <div className="flex items-center gap-2">
            <SmallBtn onClick={() => setLastRefresh(Date.now())}>
              <RefreshCw className="inline-block mr-2 -mt-0.5" /> Refresh
            </SmallBtn>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            {equipment.length === 0 ? (
              <div className="text-sm text-gray-500">No equipment found.</div>
            ) : (
              equipment.map((eq) => (
                <div key={eq.equipment_id} className="p-3 border rounded flex justify-between items-center">
                  <div>
                    <div className="font-medium">{eq.name}</div>
                    <div className="text-xs text-gray-500">Category #{eq.category_id ?? "N/A"}</div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {eq.available_quantity ?? 0}/{eq.total_quantity ?? 0}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-4 border rounded bg-white">
            <h4 className="font-medium mb-2">Add equipment</h4>
            <label className="block text-xs text-gray-600">Name</label>
            <input className="w-full p-2 border rounded mb-2" value={name} onChange={(e) => setName(e.target.value)} />
            <label className="block text-xs text-gray-600">Category ID</label>
            <input
              className="w-full p-2 border rounded mb-2"
              value={category}
              onChange={(e) => setCategory(e.target.value === "" ? "" : Number(e.target.value))}
            />
            <label className="block text-xs text-gray-600">Total quantity</label>
            <input
              className="w-full p-2 border rounded mb-4"
              type="number"
              value={qty}
              onChange={(e) => setQty(e.target.value === "" ? "" : Number(e.target.value))}
            />
            <SmallBtn
              onClick={() => {
                if (!name) return setError("equipment name required");
                createEquipment({ name, category_id: category === "" ? undefined : Number(category), total_quantity: qty === "" ? 1 : Number(qty) });
                setName("");
                setCategory("");
                setQty("");
              }}
            >
              <Plus className="inline-block mr-2 -mt-0.5" />
              Add
            </SmallBtn>
          </div>
        </div>
      </div>
    );
  };

  const RequestsPanel = () => {
    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Lending Requests</h3>
          <div className="flex items-center gap-2">
            <SmallBtn onClick={() => setLastRefresh(Date.now())}>
              <RefreshCw className="inline-block mr-2 -mt-0.5" /> Refresh
            </SmallBtn>
          </div>
        </div>

        <div className="space-y-3">
          {requests.length === 0 ? (
            <div className="text-sm text-gray-500">No requests found.</div>
          ) : (
            requests.map((r) => (
              <div key={r.request_id} className="p-3 border rounded flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="font-medium">
                    Request #{r.request_id} — {r.equipment_name ?? `Equipment #${r.equipment_id}`}
                  </div>
                  <div className="text-xs text-gray-500">
                    By: <span className="font-medium">{r.requester_name ?? `User #${r.requester_id}`}</span> • Qty: {r.quantity} •{" "}
                    <span className={r.status === "Issued" ? "text-green-600" : r.status === "Pending" ? "text-yellow-600" : "text-red-600"}>
                      {r.status}
                    </span>
                  </div>
                </div>

                <div className="mt-3 md:mt-0 flex items-center gap-2">
                  <div className="text-xs text-gray-500 text-right mr-2">
                    <div>Requested: {new Date(r.request_date).toLocaleString()}</div>
                    <div>Expected: {r.expected_return_date ? new Date(r.expected_return_date).toLocaleDateString() : "N/A"}</div>
                  </div>

                  {r.status === "Pending" && (
                    <>
                      <SmallBtn onClick={() => actOnRequest(r.request_id, "approve")}>Approve</SmallBtn>
                      <SmallBtn tone="danger" onClick={() => actOnRequest(r.request_id, "reject")}>
                        Reject
                      </SmallBtn>
                    </>
                  )}

                  {r.status === "Issued" && (
                    <SmallBtn onClick={() => actOnRequest(r.request_id, "return")}>Mark Returned</SmallBtn>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  const AnalyticsPanel = () => {
    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Usage Analytics</h3>
          <div className="flex items-center gap-2">
            <SmallBtn onClick={() => setLastRefresh(Date.now())}>
              <RefreshCw className="inline-block mr-2 -mt-0.5" /> Refresh
            </SmallBtn>
          </div>
        </div>

        <div className="bg-white p-4 rounded border">
          {analytics.length === 0 ? (
            <div className="text-sm text-gray-500">No analytics data yet.</div>
          ) : (
            <ul className="space-y-2">
              {analytics.map((a, idx) => (
                <li key={idx} className="flex justify-between">
                  <span>{a.equipment_name}</span>
                  <span className="font-semibold">{a.total_units_borrowed}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  };

  /* ----------------------------- Layout --------------------------- */
  if (!userRole || userRole === "Student") {
    // Unauthorized UI (keeps same visual from original but minimal)
    return (
      <div className="p-8 max-w-4xl mx-auto bg-white shadow-lg rounded-xl mt-10 text-center">
        <h1 className="text-3xl font-bold text-red-600 mb-4">Unauthorized Access</h1>
        <p className="text-lg text-gray-600">Your role ({userRole || "Unknown"}) does not permit access to this maintenance portal.</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto bg-white shadow-sm rounded-xl mt-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-extrabold">
            <span className="capitalize">{userRole}</span> Management Portal
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Welcome — manage users, equipment, lending requests and view usage analytics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right text-sm">
            <div className="text-gray-500">Signed in as</div>
            <div className="font-medium">{/* show nothing sensitive here */}</div>
          </div>
          <SmallBtn onClick={() => setLastRefresh(Date.now())}>
            <RefreshCw className="inline-block mr-2 -mt-0.5" /> Refresh All
          </SmallBtn>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b mb-6 bg-gray-50 p-3 rounded-t">
        <div className="inline-flex rounded-md overflow-hidden">
          {tabs.map((t) => (
            <Tab key={t} active={t === activeTab} onClick={() => setActiveTab(t)}>
              {t}
            </Tab>
          ))}
        </div>
      </div>

      {/* Content area */}
      <div className="min-h-[200px]">
        {loading ? (
          <div className="text-center py-10">
            <Loader2 className="animate-spin inline-block mr-2" /> Loading data...
          </div>
        ) : error ? (
          <div className="text-center py-6 text-red-600">{error}</div>
        ) : (
          <div>
            {activeTab === "Users" && <UsersPanel />}
            {activeTab === "Equipment" && <EquipmentPanel />}
            {activeTab === "Requests" && <RequestsPanel />}
            {activeTab === "Analytics" && <AnalyticsPanel />}
          </div>
        )}
      </div>

      <div className="mt-6 text-right text-xs text-gray-400">Last sync: {new Date(lastRefresh).toLocaleString()}</div>

      {/* operation overlay */}
      {opLoading && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center">
          <div className="bg-white p-4 rounded shadow">Processing...</div>
        </div>
      )}
    </div>
  );
}
