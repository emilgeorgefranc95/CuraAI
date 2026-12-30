import { Platform } from 'react-native';

const API_BASE = Platform.OS === 'android'
  ? 'http://10.0.2.2:3000/api'
  : 'http://localhost:3000/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || res.statusText);
  }
  return res.json();
}

export const api = {
  // Auth
  signup: (data: { name: string; email: string; password: string; age?: number; weight_kg?: number; height_cm?: number }) =>
    request<any>('/auth/signup', { method: 'POST', body: JSON.stringify(data) }),
  signin: (data: { email: string; password: string }) =>
    request<any>('/auth/signin', { method: 'POST', body: JSON.stringify(data) }),
  googleAuth: (data: { google_id: string; email: string; name: string; avatar_url?: string }) =>
    request<any>('/auth/google', { method: 'POST', body: JSON.stringify(data) }),

  // Avatar
  generateAvatar: async (base64Image: string) => {
    const res = await fetch(`${API_BASE}/avatar/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: base64Image }),
    });
    if (!res.ok) throw new Error('Avatar generation failed');
    return res.json();
  },

  // Companions
  getCompanions: () => request<any[]>('/companions'),

  // User
  createUser: (data: any) => request<any>('/users', { method: 'POST', body: JSON.stringify(data) }),
  getUser: (id: string) => request<any>(`/users/${id}`),
  updateUser: (id: string, data: any) => request<any>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Medicines
  getMedicines: (userId: string) => request<any[]>(`/users/${userId}/medicines`),
  createMedicine: (userId: string, data: any) => request<any>(`/users/${userId}/medicines`, { method: 'POST', body: JSON.stringify(data) }),
  getMedicine: (id: string) => request<any>(`/medicines/${id}`),
  updateMedicine: (id: string, data: any) => request<any>(`/medicines/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteMedicine: (id: string) => request<any>(`/medicines/${id}`, { method: 'DELETE' }),

  // Schedules
  getSchedules: (medicineId: string) => request<any[]>(`/medicines/${medicineId}/schedules`),

  // Dose Logs
  getTodayDoses: (userId: string) => request<any[]>(`/users/${userId}/doses/today`),
  updateDoseStatus: (id: string, data: any) => request<any>(`/doses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  getDoseHistory: (userId: string, month: string) => request<any[]>(`/users/${userId}/doses/history?month=${month}`),

  // Refills
  getRefills: (userId: string) => request<any[]>(`/users/${userId}/refills`),
  refillMedicine: (id: string, stockCount: number) =>
    request<any>(`/medicines/${id}/refill`, { method: 'PUT', body: JSON.stringify({ stock_count: stockCount }) }),

  // Prescription Scan
  scanPrescription: (base64Image: string) =>
    request<any>('/prescriptions/scan', { method: 'POST', body: JSON.stringify({ image: base64Image }) }),

  // Caregiver
  getCaregiver: (userId: string) => request<any>(`/users/${userId}/caregiver`),
  updateCaregiver: (userId: string, data: { caregiver_name?: string; caregiver_phone?: string; caregiver_email?: string; caregiver_notify_after_min?: number }) =>
    request<any>(`/users/${userId}/caregiver`, { method: 'PUT', body: JSON.stringify(data) }),

  // Weekly Summary
  getWeeklySummary: (userId: string) => request<any>(`/users/${userId}/summary/weekly`),

  // Chat
  sendMessage: (userId: string, message: string) => request<any>(`/users/${userId}/chat`, { method: 'POST', body: JSON.stringify({ message }) }),
  getChatHistory: (userId: string) => request<any[]>(`/users/${userId}/chat`),
};
