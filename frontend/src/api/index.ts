import { API_URL } from "../config";

const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getProjects = async () => {
  const res = await fetch(`${API_URL}/project/get_all_projects`, {
    headers: getAuthHeaders(),
  });
  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  return res.json();
};

export const getDepts = async () => {
  const res = await fetch(`${API_URL}/department/get_all_departments`, {
    headers: getAuthHeaders(),
  });
  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  return res.json();
};

export const addBill = async (billData: {
  projectId: number;
  billNo: number;
  billAmount: number;
  billDate: string;
}) => {
  const res = await fetch(`${API_URL}/bill/add_bill`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(billData),
  });
  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};

export const getBillSummary = async (projectId: number) => {
  const res = await fetch(`${API_URL}/bill/summary/${projectId}`, {
    headers: getAuthHeaders(),
  });
  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  return res.json();
};

export const getPendingBills = async () => {
  const res = await fetch(`${API_URL}/approval/pending`, {
    headers: getAuthHeaders(),
  });
  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  return res.json();
};

export const approveBill = async (billId: number) => {
  const res = await fetch(`${API_URL}/approval/approve/${billId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
  });
  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};

export const rejectBill = async (billId: number, reason?: string) => {
  const res = await fetch(`${API_URL}/approval/reject/${billId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ reason }),
  });
  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};