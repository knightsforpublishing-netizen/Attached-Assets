export interface User {
  id: string;
  full_name: string;
  email: string;
  role: string;
  unit_id: string;
  is_active: boolean;
  created_at: string;
}

export interface Patient {
  id: string;
  unit_id: string;
  full_name: string;
  sex: "male" | "female";
  date_of_birth?: string;
  age?: number;
  phone?: string;
  address?: string;
  file_number?: string;
  national_id?: string;
  chronic_diseases?: string[];
  drug_allergies?: string;
  brief_history?: string;
  examination?: string;
  diagnosis?: string;
  investigations?: string;
  notes?: string;
  created_by?: string;
  created_at: string;
  updated_at?: string;
  last_visit_date?: string;
  visit_count?: number;
}

export interface Vitals {
  bp?: string;
  pulse?: string;
  temp?: string;
  rr?: string;
  spo2?: string;
  rbs?: string;
}

export interface Visit {
  id: string;
  unit_id: string;
  patient_id: string;
  doctor_name: string;
  visit_date: string;
  chief_complaint: string;
  history?: string;
  previous_history?: string;
  vitals?: Vitals;
  examination?: string;
  diagnosis: string;
  plan?: string;
  medications?: string;
  investigations?: string;
  referral?: boolean;
  follow_up?: string;
  next_review_date?: string;
  created_at: string;
}

export interface Document {
  id: string;
  unit_id: string;
  patient_id: string;
  category: string;
  title: string;
  notes?: string;
  file_path: string;
  file_type?: string;
  uploaded_by?: string;
  uploaded_at: string;
}

export type DocumentCategory =
  | "تحاليل"
  | "أشعة"
  | "وصفات"
  | "تحويل"
  | "تقرير خروج"
  | "ANC"
  | "أخرى";

export const DOCUMENT_CATEGORIES: DocumentCategory[] = [
  "تحاليل",
  "أشعة",
  "وصفات",
  "تحويل",
  "تقرير خروج",
  "ANC",
  "أخرى",
];
