export type Collaborator = {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  price_percentage: number;
};

export type Service = {
  id: number;
  name: string;
  description?: string;
  base_price: number;
};

export type CollaboratorService = {
  id: number;
  collaborator_id: number;
  service_id: number;
  price: number;
};

export type DailyPerformance = {
  id: number;
  collaborator_id: number;
  service_id: number;
  date: string;
  quantity: number;
  notes?: string;
  patient_code?: string;
  collaborator_name?: string;
  service_name?: string;
};

export type OrthodonticPerformance = {
  id: number;
  patient_first_name: string;
  patient_last_name: string;
  fee: number;
  date: string;
  notes?: string;
};

export type Employee = {
  id: number;
  first_name: string;
  last_name: string;
  contract_hours_per_week: number;
  vacation_days_per_year: number;
  monday_hours: number;
  tuesday_hours: number;
  wednesday_hours: number;
  thursday_hours: number;
  friday_hours: number;
  saturday_hours: number;
  sunday_hours: number;
  non_working_hours?: string;
};

export type EmployeeTimeEntry = {
  id: number;
  employee_id: number;
  date: string;
  entry_type: 'work' | 'vacation' | 'overtime';
  hours_worked: number;
  notes?: string;
  source: 'automatic' | 'manual';
  original_hours_worked?: number;
};

export type EmployeeSummary = {
  employee: Employee;
  expectedHours: number;
  workedHours: number;
  overtimeHours: number;
  vacationDays: number;
  vacationUsed: number;
  weekHours: number;
};

export type ReportItem = {
  collaborator: Collaborator;
  services: Array<{
    service: Service;
    quantity: number;
    total: number;
  }>;
  total: number;
};

export type ReportResponse = {
  items: ReportItem[];
  grandTotal: number;
  month?: number;
  year: number;
};
