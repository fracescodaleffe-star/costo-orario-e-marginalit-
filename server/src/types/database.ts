export interface CollaboratorsTable {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  price_percentage: number;
  created_at: string;
}

export interface ServicesTable {
  id: number;
  name: string;
  description: string | null;
  base_price: number;
  created_at: string;
}

export interface CollaboratorServicesTable {
  id: number;
  collaborator_id: number;
  service_id: number;
  price: number;
  created_at: string;
}

export interface DailyPerformancesTable {
  id: number;
  collaborator_id: number;
  service_id: number;
  date: string;
  quantity: number;
  notes: string | null;
  patient_code: string | null;
  created_at: string;
}

export interface OrthodonticPerformancesTable {
  id: number;
  patient_first_name: string;
  patient_last_name: string;
  fee: number;
  date: string;
  notes: string | null;
  created_at: string;
}

export interface EmployeesTable {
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
  non_working_hours: string | null;
  created_at: string;
}

export interface EmployeeTimeEntriesTable {
  id: number;
  employee_id: number;
  date: string;
  entry_type: 'work' | 'vacation' | 'overtime';
  hours_worked: number;
  notes: string | null;
  source: 'automatic' | 'manual';
  original_hours_worked: number | null;
  created_at: string;
}

export interface Database {
  collaborators: CollaboratorsTable;
  services: ServicesTable;
  collaborator_services: CollaboratorServicesTable;
  daily_performances: DailyPerformancesTable;
  orthodontic_performances: OrthodonticPerformancesTable;
  employees: EmployeesTable;
  employee_time_entries: EmployeeTimeEntriesTable;
}
