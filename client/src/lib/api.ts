const API_PREFIX = '/api';

type RequestOptions = RequestInit & { params?: Record<string, string | number | undefined> };

const buildUrl = (path: string, params?: Record<string, string | number | undefined>) => {
  const url = new URL(`${API_PREFIX}${path}`, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString().replace(window.location.origin, '');
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const url = buildUrl(path, options.params);
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options,
    body: options.body && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Errore di rete');
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export const api = {
  health: () => request<{ status: string }>('/health'),
  getCollaborators: () => request('/collaborators'),
  addCollaborator: (data: unknown) => request('/collaborators', { method: 'POST', body: data }),
  updateCollaboratorPercentage: (id: number, percentage: number) =>
    request(`/collaborators/${id}/percentage`, { method: 'PUT', body: { percentage } }),
  getServices: () => request('/services'),
  addService: (data: unknown) => request('/services', { method: 'POST', body: data }),
  updateService: (id: number, data: unknown) => request(`/services/${id}`, { method: 'PUT', body: data }),
  deleteService: (id: number) => request(`/services/${id}`, { method: 'DELETE' }),
  importServices: (data: unknown) => request('/services/import', { method: 'POST', body: data }),
  getCollaboratorServices: (collaboratorId: number) => request(`/collaborator-services/${collaboratorId}`),
  addCollaboratorService: (data: unknown) => request('/collaborator-services', { method: 'POST', body: data }),
  getDailyPerformances: (date?: string) => request('/daily-performances', { params: { date } }),
  addDailyPerformance: (data: unknown) => request('/daily-performances', { method: 'POST', body: data }),
  deleteDailyPerformance: (id: number) => request(`/daily-performances/${id}`, { method: 'DELETE' }),
  getOrthodonticPerformances: (date?: string) => request('/orthodontic-performances', { params: { date } }),
  addOrthodonticPerformance: (data: unknown) => request('/orthodontic-performances', { method: 'POST', body: data }),
  deleteOrthodonticPerformance: (id: number) => request(`/orthodontic-performances/${id}`, { method: 'DELETE' }),
  getEmployees: () => request('/employees'),
  addEmployee: (data: unknown) => request('/employees', { method: 'POST', body: data }),
  getEmployeeTimeEntries: (employeeId: number, params: { year?: number; month?: number } = {}) =>
    request(`/employee-time-entries/${employeeId}`, { params }),
  addEmployeeTimeEntry: (data: unknown) => request('/employee-time-entries', { method: 'POST', body: data }),
  updateEmployeeTimeEntry: (id: number, data: unknown) => request(`/employee-time-entries/${id}`, { method: 'PUT', body: data }),
  getEmployeeSummaries: () => request('/employees/summary'),
  getMonthlyReport: (year: number, month: number) => request('/monthly-report', { params: { year, month } }),
  getAnnualReport: (year: number, yearToDate?: boolean) => request('/annual-report', { params: { year, yearToDate } }),
  getPerformanceStats: () => request('/performance-stats'),
  getCollaboratorPerformanceStats: () => request('/collaborator-performance-stats'),
  backup: () => request<ArrayBuffer>('/backup'),
  restore: (formData: FormData) =>
    fetch('/api/restore', {
      method: 'POST',
      body: formData
    }).then((res) => {
      if (!res.ok) throw new Error('Ripristino fallito');
      return res.json();
    })
};
