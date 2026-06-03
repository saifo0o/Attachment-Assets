export type UserRole = 'employee' | 'manager' | 'admin';

export interface User {
  id: string;
  employee_id: string;
  full_name: string;
  email: string;
  phone: string;
  role: UserRole;
  department_id: string;
  position: string;
  emergency_contact?: string;
  avatar_color: string;
  created_at: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
}

export type AnnouncementCategory = 'Company' | 'Department' | 'Event' | 'Urgent';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  author_id: string;
  category: AnnouncementCategory;
  department_id?: string;
  created_at: string;
}

export type LeaveType = 'Annual' | 'Sick' | 'Emergency' | 'Maternity' | 'Unpaid';
export type LeaveStatus = 'pending' | 'approved' | 'rejected';

export interface LeaveRequest {
  id: string;
  employee_id: string;
  leave_type: LeaveType;
  start_date: string;
  end_date: string;
  reason: string;
  status: LeaveStatus;
  manager_comment?: string;
  created_at: string;
}

export type DocumentCategory = 'SOPs' | 'HR Policies' | 'Employee Handbook' | 'Forms';

export interface Document {
  id: string;
  title: string;
  category: DocumentCategory;
  description: string;
  file_url: string;
  file_type: string;
  file_size: string;
  uploaded_by: string;
  created_at: string;
}

export type NotificationType = 'announcement' | 'leave' | 'document' | 'system';

export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  read_status: boolean;
  created_at: string;
  type: NotificationType;
  ref_id?: string;
}
