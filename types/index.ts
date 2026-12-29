export interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  role: 'user' | 'admin' | 'center_admin';
  phone?: string;
  postal_code?: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon: string;
  test_count: number;
  created_at: string;
}

export interface Test {
  id: string;
  name: string;
  slug: string;
  description?: string;
  category_id: string;
  modality: string;
  fasting_required: boolean;
  report_time_hours: number;
  parameters_count?: number;
  created_at: string;
  category?: Category;
}

export interface Center {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo_url?: string;
  rating: number;
  review_count: number;
  verified: boolean;
  home_collection: boolean;
  nabl_accredited: boolean;
  website?: string;
  phone?: string;
  email?: string;
  master_center?: boolean;
  master_source?: string;
  created_at: string;
}

export interface Branch {
  id: string;
  center_id: string;
  name: string;
  address?: string;
  city: string;
  state: string;
  pincode: string | null;
  latitude: number | null;
  longitude: number | null;
  locality: string;
  locality_id: string | null;
  location_quality: "provider" | "locality" | "unknown";
  location_source?: string;
  address_source?: string;
  service_groups: string;
  service_scope: string;
  service_source?: string;
  rating?: number | null;
  review_count?: number | null;
  phone?: string;
  opening_hours?: string;
  created_at: string;
  center?: Center;
}

export interface Price {
  id: string;
  test_id: string;
  center_id: string;
  branch_id?: string;
  price: number | null; // null when the center offers this test but no verified real price has been published
  discounted_price?: number;
  home_collection_price?: number;
  source?: string;
  price_confirmed: boolean; // false = show "Call to confirm price" instead of a number
  available: boolean;
  created_at: string;
  test?: Test;
  center?: Center;
  branch?: Branch;
}

export interface Review {
  id: string;
  center_id: string;
  user_id: string;
  rating: number;
  comment?: string;
  created_at: string;
  user?: User;
  center?: Center;
}

export interface Booking {
  id: string;
  user_id: string;
  test_id: string;
  center_id: string;
  branch_id?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  booking_date: string;
  booking_type: 'lab_visit' | 'home_collection';
  total_amount: number;
  created_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  test_id?: string;
  center_id?: string;
  created_at: string;
}

export interface SearchHistory {
  id: string;
  user_id: string;
  query: string;
  filters?: Record<string, any>;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'booking' | 'price_drop' | 'general';
  read: boolean;
  created_at: string;
}

export interface Package {
  id: string;
  name: string;
  slug: string;
  description?: string;
  created_at: string;
  tests?: Test[];
}

export interface PackageTest {
  id: string;
  package_id: string;
  test_id: string;
  created_at: string;
}

export interface PackagePrice {
  id: string;
  package_id: string;
  center_id: string;
  branch_id?: string;
  price: number;
  discounted_price?: number;
  available: boolean;
  created_at: string;
  package?: Package;
  center?: Center;
  branch?: Branch;
}

