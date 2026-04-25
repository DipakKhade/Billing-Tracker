
import { useEffect, useState } from 'react';
import { API_URL } from '../config';
import { getProjects } from '../api';

interface Approval {
  approved: boolean;
  approvedBy: string | null;
}

interface Bill {
  id: number;
  billNo: string;
  billAmount: number;
  billDate: string;
  status: 'approved' | 'pending';
  createdBy: string;
  approvals: {
    local: Approval;
    district: Approval;
    state: Approval;
  };
}

interface SummaryData {
  counts: { total: number; approved: number; pending: number };
  bills: Bill[];
}

type Filter = 'all' | 'approved' | 'pending';

const formatDate = (dateStr: string): string => {
    return new Date(dateStr).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

export default function SummaryReport() {

    const [projectId, setProjectId] = useState(1);
    const [data, setData] = useState<SummaryData | null>(null);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState<Filter>('all');
    const [projects, setProjects] = useState<{ id: number; name: string }[]>([]);


    const fetchSummary = async (pId: number = 1) => {
        setLoading(true);
        try {
        const res = await fetch(`${API_URL}/bill/summary/${pId}`);
        const json = await res.json();
        setData(json);
        } catch (err) {
        console.error(err);
        } finally {
        setLoading(false);
        }
    };

    useEffect(() => {
        (async () => await fetchSummary(projectId))()
        getProjects().then(setProjects).catch(console.error);

    }, [projectId]);

    const filteredBills = data?.bills.filter(b =>
        filter === 'all' ? true : b.status === filter
    ) ?? [];

    const ApprovalDot = ({ ap, label }: { ap: Approval; label: string }) => (
        <div
        title={ap.approvedBy ? `${label}: ${ap.approvedBy}` : `${label}: pending`}
        className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-medium border ${
            ap.approved
            ? 'bg-teal-50 text-teal-800 border-teal-300'
            : 'bg-gray-100 text-gray-500 border-gray-300'
        }`}
        >
        {label[0]}
        </div>
    );

  return (
    <div className="max-w-5xl mx-auto p-6">

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-lg font-medium text-gray-900">Summary report</h1>
        <select
          value={projectId}
          onChange={e => { setProjectId(Number(e.target.value)); setFilter('all'); }}
          className="h-9 px-3 text-sm border border-gray-300 rounded-lg outline-none focus:border-blue-400"
        >
          {projects.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {/* Count cards */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Total bills',  value: data?.counts.total    ?? '--', cls: 'text-gray-900' },
          { label: 'Approved',     value: data?.counts.approved ?? '--', cls: 'text-teal-700' },
          { label: 'Pending',      value: data?.counts.pending  ?? '--', cls: 'text-amber-700' },
        ].map(c => (
          <div key={c.label} className="bg-gray-50 rounded-lg p-4">
            <p className="text-xs text-gray-500 mb-1.5">{c.label}</p>
            <p className={`text-3xl font-medium ${c.cls}`}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 mb-4">
        {(['all', 'approved', 'pending'] as Filter[]).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              filter === f
                ? 'bg-gray-100 border-gray-400 text-gray-900 font-medium'
                : 'border-gray-200 text-gray-500 hover:border-gray-300'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-xl overflow-hidden">
  <table className="w-full border-collapse text-sm" style={{ tableLayout: 'fixed' }}>
    <thead>
      <tr className="bg-gray-50 border-b border-gray-200">
        <th className="text-left text-xs text-gray-500 font-medium px-4 py-2.5 w-36">Bill no.</th>
        <th className="text-left text-xs text-gray-500 font-medium px-4 py-2.5 w-36">Amount</th>
        <th className="text-left text-xs text-gray-500 font-medium px-4 py-2.5 w-32">Date</th>
        <th className="text-left text-xs text-gray-500 font-medium px-4 py-2.5 w-28">Status</th>
        <th className="text-left text-xs text-gray-500 font-medium px-4 py-2.5 w-32">Approvals</th>
        <th className="text-left text-xs text-gray-500 font-medium px-4 py-2.5">Created by</th>
      </tr>
    </thead>
    <tbody>
      {loading ? (
        <tr>
          <td colSpan={6} className="text-center text-gray-400 py-10 text-sm">Loading...</td>
        </tr>
      ) : filteredBills.length === 0 ? (
        <tr>
          <td colSpan={6} className="text-center text-gray-400 py-10 text-sm">No bills found</td>
        </tr>
      ) : filteredBills.map((bill, i) => (
        <tr
          key={bill.id}
          className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
            i === filteredBills.length - 1 ? 'border-none' : ''
          }`}
        >
          <td className="px-4 py-3 font-mono text-xs text-gray-800 truncate">{bill.billNo}</td>
          <td className="px-4 py-3 tabular-nums whitespace-nowrap">
            ₹{bill.billAmount.toLocaleString('en-IN')}
          </td>
          <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatDate(bill.billDate)}</td>
          <td className="px-4 py-3">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
              bill.status === 'approved'
                ? 'bg-teal-50 text-teal-800 border-teal-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}>
              {bill.status}
            </span>
          </td>
          <td className="px-4 py-3">
            <div className="flex gap-1">
              <ApprovalDot ap={bill.approvals.local}    label="Local"    />
              <ApprovalDot ap={bill.approvals.district} label="District" />
              <ApprovalDot ap={bill.approvals.state}    label="State"    />
            </div>
          </td>
          <td className="px-4 py-3 text-gray-500">{bill.createdBy}</td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
    </div>
  );
}