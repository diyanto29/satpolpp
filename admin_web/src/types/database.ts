export type Role = 'admin' | 'pimpinan' | 'anggota';

export interface Team {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
}

export interface User {
  id: number;
  auth_id: string | null;
  team_id: number | null;
  nip: string;
  name: string;
  email?: string | null;
  phone: string | null;
  role: Role;
  position_title?: string | null;
  invite_status?: 'invited' | 'active' | 'inactive';
  is_active: boolean;
  team?: Team;
  created_at?: string;
  updated_at?: string;
}

export interface PostLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
}

export interface PatrolCheckpoint {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
  description: string | null;
  post_location_id?: number | null;
  assigned_team_id?: number | null;
  priority_level?: 'tinggi' | 'sedang' | 'rutin';
  post_location?: PostLocation;
  assigned_team?: Team;
}

export interface Shift {
  id: number;
  name: string;
  start_time: string;
  end_time: string;
}

export interface Schedule {
  id: number;
  schedule_date: string;
  team_id: number;
  shift_id: number;
  post_location_id: number;
  notes: string | null;
  team?: Team;
  shift?: Shift;
  post_location?: PostLocation;
}

export interface Attendance {
  id: number;
  user_id: number;
  schedule_id: number;
  check_in_time: string;
  check_out_time: string | null;
  check_in_lat: number;
  check_in_lng: number;
  check_out_lat?: number | null;
  check_out_lng?: number | null;
  status: 'active' | 'completed' | 'cancelled';
  user?: User;
  schedule?: Schedule;
}

export interface LocationLog {
  id: number;
  attendance_id: number;
  latitude: number;
  longitude: number;
  speed: number | null;
  accuracy: number | null;
  battery_level: number | null;
  recorded_at: string;
}

export interface ActivityReport {
  id: number;
  attendance_id: number;
  category: 'patroli_rutin' | 'penertiban_pkl' | 'trantibum' | 'miras_asusila' | 'pengamanan_giat' | 'lainnya';
  location_name: string | null;
  reported_person: string | null;
  reported_person_contact: string | null;
  description: string;
  action_taken: string;
  latitude: number;
  longitude: number;
  photo_path: string;
  status: 'pending' | 'verified' | 'follow_up';
  admin_notes: string | null;
  created_at: string;
  attendance?: Attendance;
}

