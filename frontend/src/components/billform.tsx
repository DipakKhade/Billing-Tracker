import { useState, useEffect } from 'react';
import NetworkManager from '../network';
import { offlineDb, type PendingBill } from '../db';
import { useBillSync } from '../hooks/billsync';
import { toast } from 'sonner';
import { getDepts, getProjects } from '../api';
import { API_URL } from '../config';


export default function BillForm() {
  const [isOnline, setIsOnline] = useState(NetworkManager.isOnline());
  const [queue, setQueue] = useState<PendingBill[]>([]);
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState([])
  const [departments, setDepartments] = useState([])
  const [fillteredProjects, setFillteredProjects] = useState([])

  const [form, setForm] = useState({
    projectId: '',
    billNo: '',
    billAmount: '',
    billDate: '',
    departmentId: ''
  });

  const { syncPendingBills } = useBillSync();

  useEffect(() => {
    const unsub = NetworkManager.subscribe(setIsOnline);
    return unsub;
  }, []);

  const loadQueue = async () => {
    const all = await offlineDb.pendingBills.toArray();
    console.log('all local db bills ---', all)
    setQueue(all);
    // await offlineDb.clearAllBills()
  };

  useEffect(() => {
    (async() => await loadQueue())();
    getProjects().then(x => setProjects(x))
    getDepts().then(x => setDepartments(x))
  }, []);

  const handleSubmit = async () => {
    const { projectId, billNo, billAmount, billDate } = form;
    if (!projectId || !billNo || !billAmount || !billDate) {
      toast('Please fill all fields');
      return;
    }

    setLoading(true);
    const bill = {
      projectId: Number(projectId),
      billNo,
      billAmount: Number(billAmount),
      billDate,
      synced: false,
      createdAt: new Date().toISOString(),
      retryCount: 0,
    };

    try {
      if (isOnline) {
        const res = await fetch(`${API_URL}/bill/add_bill`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bill),
        });

        if (res.ok) {
          await offlineDb.pendingBills.add({ ...bill, synced: true });
          toast('Bill submitted successfully');
        } else {
          const err = await res.json();
          toast(err.message || 'Server error');
          setLoading(false);
          return;
        }
      } else {
        await offlineDb.pendingBills.add(bill);
        toast('Saved offline — will sync when online');
      }

      setForm({ projectId: '', billNo: '', billAmount: '', billDate: '', departmentId:'' });
      await loadQueue();
    } catch {
      await offlineDb.pendingBills.add(bill);
      toast('Network error — saved offline');
      await loadQueue();
    } finally {
      setLoading(false);
    }
  };

  const handleSyncNow = async () => {
    await syncPendingBills();
    await loadQueue();
    toast('Sync complete');
  };

  const pending = queue.filter(b => !b.synced);

  return (
    <div className="max-w-lg mx-auto p-6 font-sans">

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-lg font-medium text-gray-900">Submit bill</h1>
        <span className={`flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-md border ${
          isOnline
            ? 'bg-teal-50 text-teal-800 border-teal-300'
            : 'bg-orange-50 text-orange-800 border-orange-300'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-teal-600' : 'bg-orange-500'}`} />
          {isOnline ? 'Online' : 'Offline'}
        </span>
      </div>

      {/* Form card */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <div className="mb-4">
          <label className="block text-sm text-gray-500 font-medium mb-1.5">Department</label>
          <select
            value={form.departmentId}
            onChange={e => {
              const departmentId = e.target.value;
              setForm(x => ({ ...x, departmentId }));
              (()=> {
                const filteredProjects = projects.filter(x => x.departmentId == departmentId)
                setFillteredProjects([...filteredProjects])
              })();
            }}
            className="w-full h-10 px-3 text-sm border border-gray-300 rounded-lg outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">Select department</option>
            {departments.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <div className="mb-4">
          <label className="block text-sm text-gray-500 font-medium mb-1.5">Project</label>
          <select
            value={form.projectId}
            onChange={e => setForm(f => ({ ...f, projectId: e.target.value }))}
            className="w-full h-10 px-3 text-sm border border-gray-300 rounded-lg outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">Select project</option>
            {fillteredProjects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-sm text-gray-500 font-medium mb-1.5">Bill number</label>
            <input
              type="text"
              value={form.billNo}
              onChange={e => setForm(f => ({ ...f, billNo: e.target.value }))}
              placeholder="BILL-2024-001"
              className="w-full h-10 px-3 text-sm border border-gray-300 rounded-lg outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-500 font-medium mb-1.5">Bill date</label>
            <input
              type="date"
              value={form.billDate}
              onChange={e => setForm(f => ({ ...f, billDate: e.target.value }))}
              className="w-full h-10 px-3 text-sm border border-gray-300 rounded-lg outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="mb-5">
          <label className="block text-sm text-gray-500 font-medium mb-1.5">Bill amount (₹)</label>
          <input
            type="number"
            value={form.billAmount}
            onChange={e => setForm(f => ({ ...f, billAmount: e.target.value }))}
            placeholder="0"
            min="1"
            className="w-full h-10 px-3 text-sm border border-gray-300 rounded-lg outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className={`w-full h-11 rounded-lg text-sm font-medium text-white flex items-center justify-center gap-2 disabled:opacity-50 transition-opacity ${
            isOnline ? 'bg-teal-600 hover:bg-teal-700' : 'bg-orange-600 hover:bg-orange-700'
          }`}
        >
          {loading ? 'Processing...' : isOnline ? 'Submit bill' : 'Save offline'}
        </button>
      </div>

      {/* Pending queue */}
      {queue.length > 0 && (
        <div className="mt-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-500">
              Pending sync ({pending.length})
            </span>
            <button
              onClick={handleSyncNow}
              disabled={!isOnline}
              className="text-xs text-blue-600 border border-blue-300 rounded-md px-2.5 py-1 disabled:opacity-40"
            >
              Sync now
            </button>
          </div>

          <div className="space-y-2">
            {queue.map(bill => (
              <div key={bill.id} className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <div>
                  <p className="text-sm font-medium font-mono text-gray-800">{bill.billNo}</p>
                  <p className="text-xs text-gray-400">
                    ₹{Number(bill.billAmount).toLocaleString('en-IN')} · {bill.billDate}
                  </p>
                </div>
                <span className={`text-xs font-mono px-2 py-0.5 rounded border ${
                  bill.synced
                    ? 'bg-green-50 text-green-700 border-green-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}>
                  {bill.synced ? 'synced' : 'pending'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}