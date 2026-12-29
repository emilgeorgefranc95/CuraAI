export type MedicineType = 'tablet' | 'injection' | 'capsule' | 'syrup' | 'inhaler';
export type FrequencyType = 'daily' | 'specific_days' | 'interval' | 'as_needed';
export type MealAnchor = 'breakfast' | 'lunch' | 'dinner';
export type DoseStatus = 'pending' | 'taken' | 'missed' | 'skipped';
export type MealTag = 'pre_meal' | 'post_meal';
export type ChatRole = 'user' | 'assistant';

export interface Companion {
  id: string;
  name: string;
  role: string;
  avatar_url: string;
  intro_text: string;
}

export interface User {
  id: string;
  name: string;
  age: number;
  email?: string;
  auth_provider?: 'email' | 'google';
  wake_time: string;
  bed_time: string;
  breakfast_time: string;
  lunch_time: string;
  dinner_time: string;
  companion_id: string;
  snooze_minutes: number;
  weight_kg?: number;
  height_cm?: number;
  blood_type?: string;
  allergies?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  avatar_url?: string;
  streak_current: number;
  streak_longest: number;
  caregiver_name?: string;
  caregiver_phone?: string;
  caregiver_notify: boolean;
  pharmacy_name?: string;
  pharmacy_phone?: string;
  created_at: string;
}

export interface Medicine {
  id: string;
  user_id: string;
  name: string;
  type: MedicineType;
  dosage: string;
  frequency_type: FrequencyType;
  interval_hours?: number;
  days_of_week?: string;
  photo_url?: string;
  doctor_name?: string;
  doctor_phone?: string;
  stock_count?: number;
  stock_total?: number;
  expiry_date?: string;
  notes?: string;
  created_at: string;
}

export interface Schedule {
  id: string;
  medicine_id: string;
  time: string;
  meal_anchor?: MealAnchor;
}

export interface DoseLog {
  id: string;
  medicine_id: string;
  schedule_id: string;
  scheduled_at: string;
  status: DoseStatus;
  logged_at?: string;
  skip_reason?: string;
  insulin_units?: number;
  meal_tag?: MealTag;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  role: ChatRole;
  content: string;
  created_at: string;
}

export interface DoseWithMedicine extends DoseLog {
  medicine: Medicine;
  schedule: Schedule;
}
