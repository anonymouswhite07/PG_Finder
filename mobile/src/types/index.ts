export type UserRole = "user" | "owner";

export interface TrustScoreBreakdown {
  score: number;
  max_score: number;
  missing_items: string[];
  disclaimer: string;
}

export interface PGFacilities {
  washing_machine: boolean;
  wifi: boolean;
  parking: boolean;
  power_backup: boolean;
  cctv: boolean;
  housekeeping: boolean;
  other_facilities: string[];
}

export interface PGImage {
  id: string;
  image_url: string;
  display_order: number;
}

export interface PGListing {
  id: string;
  owner_id: string;
  name: string;
  contact_phone: string;
  contact_email: string;
  address: string;
  city: string;
  locality: string;
  latitude?: number | null;
  longitude?: number | null;
  rent_min: number;
  rent_max: number;
  gender_category: "boys" | "girls" | "unisex";
  room_type: "ac" | "non_ac" | "both";
  food_available: boolean;
  sharing_options: number[];
  description?: string | null;
  trust_score: number;
  trust_breakdown?: TrustScoreBreakdown | null;
  is_published: boolean;
  images: PGImage[];
  facilities?: PGFacilities | null;
  is_favourite: boolean;
  distance_km?: number | null;
  created_at: string;
  updated_at: string;
}

export interface PaginatedPGs {
  items: PGListing[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface UserProfile {
  user_id: string;
  email: string;
  role: "user";
  full_name: string;
  dob: string;
  address: string;
  phone: string;
  gender: "Male" | "Female" | "Other";
  occupation: "student" | "employee";
  college_name?: string | null;
  course_degree?: string | null;
  year_of_study?: string | null;
  years_of_experience?: number | null;
  company_name?: string | null;
  created_at: string;
}

export interface OwnerProfile {
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  created_at: string;
}

export interface DailyQuote {
  quote_date: string;
  text: string;
  author: string;
  timezone: string;
}

export interface OwnerDashboardData {
  owner: OwnerProfile;
  listings: PGListing[];
  total_favourites: number;
  daily_quote: DailyQuote;
}

export interface OwnerFavouritesCount {
  total_favourites: number;
  listings: {
    pg_id: string;
    pg_name: string;
    favourite_count: number;
  }[];
}

export interface AuthTokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  role: UserRole;
  user_id: string;
  email: string;
}
