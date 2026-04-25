import { useEffect, useState } from "react";
import { getPendingBills, approveBill, rejectBill } from "../api";
import { useAuth } from "../context/auth";
import { toast } from "sonner";

interface Bill {
  id: number;
  billNo: number;
  billAmount: number;
  billDate: string;
  createdBy: string;
  projectName: string;
  departmentName: string;
  approvals: {
    local: boolean;
    district: boolean;
    state: boolean;
  };
}

export default function Approval() {
  const { user } = useAuth();
  const [bills, setBills] = useState<Bill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchPendingBills();
  }, []);

  const fetchPendingBills = async () => {
    try {
      setIsLoading(true);
      const data = await getPendingBills();
      setBills(data.bills);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (billId: number) => {
    try {
      setActionLoading(billId);
      await approveBill(billId);
      toast.success("Bill approved successfully");
      fetchPendingBills();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (billId: number) => {
    const reason = prompt("Enter rejection reason (optional):");
    try {
      setActionLoading(billId);
      await rejectBill(billId, reason || undefined);
      toast.success("Bill rejected");
      fetchPendingBills();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setActionLoading(null);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pending Approvals</h1>
        <p className="text-gray-500 mt-1">
          Approve or reject bills at the {user?.role} level
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : bills.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <div className="text-gray-400 text-4xl mb-4">✓</div>
          <h3 className="text-lg font-medium text-gray-900">No pending bills</h3>
          <p className="text-gray-500 mt-1">
            All bills at your level have been processed
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bill Details
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Project
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created By
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {bills.map((bill) => (
                <tr key={bill.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">
                      #{bill.billNo}
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatDate(bill.billDate)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{bill.projectName}</div>
                    <div className="text-sm text-gray-500">{bill.departmentName}</div>
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {formatCurrency(bill.billAmount)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{bill.createdBy}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(bill.id)}
                        disabled={actionLoading === bill.id}
                        className="px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                      >
                        {actionLoading === bill.id ? "..." : "Approve"}
                      </button>
                      <button
                        onClick={() => handleReject(bill.id)}
                        disabled={actionLoading === bill.id}
                        className="px-3 py-1.5 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                      >
                        {actionLoading === bill.id ? "..." : "Reject"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}