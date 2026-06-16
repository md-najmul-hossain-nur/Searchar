export interface UserProfile {
  user_id?: number;
  volunteer_id?: number;
  police_id?: number;
  camera_id?: number;
  full_name: string;
  email: string | null;
  mobile: string | null;
  bio: string | null;
  profile_photo: string | null;
  cover_photo: string | null;
  profile_photo_url: string | null;
  cover_photo_url: string | null;
  date_of_birth: string | null;
  gender: string | null;
  street: string | null;
  city: string | null;
  postal_code: string | null;
  country: string | null;
  created_at: string;
}

export interface PostComment {
  comment_id: number;
  actor_name: string;
  actor_role: string;
  is_anonymous: boolean;
  comment_text: string;
  created_at: string;
}

export interface Post {
  id: number;
  case_id: string | null;
  author_role: string;
  author_id: number;
  author_name: string;
  category: string;
  text: string;
  media_url: string | null;
  media_type: string | null;
  share_anonymous: number;
  status?: string;
  created_at: string;
  likes_count: number;
  comments_count: number;
  liked_by_me: boolean;
}

export interface MissingPerson {
  report_id: number;
  full_name: string;
  nickname: string | null;
  gender: string;
  age: number | null;
  last_seen_location: string;
  last_seen_date: string | null;
  photo_url: string | null;
  status: string;
  created_at: string;
}

export interface Notification {
  notification_id: number;
  title: string;
  message: string;
  level: string;
  is_read: boolean;
  meta: Record<string, unknown> | null;
  created_at: string;
}

export interface Mission {
  mission_id: number;
  mission_title: string;
  mission_details: string;
  mission_location: string;
  status: string;
  response_status: string | null;
  case_ref: string | null;
  proof_file: string | null;
  assigned_at: string;
  completed_at: string | null;
}

export interface CameraFeed {
  feed_id: number;
  feed_label: string;
  camera_location: string;
  feed_type: string;
  is_active: number;
  allow_ai_detection: number;
  allow_public_viewing: number;
  video_url: string | null;
  accumulated_seconds: number;
}

export interface CrimeCase {
  crime_id: number;
  case_ref: string;
  report_type: string;
  severity: string;
  status: string;
  landmark: string | null;
  description: string;
  submitted_at: string;
}
