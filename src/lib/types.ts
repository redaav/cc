export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Ride {
  id: string;
  user_id: string;
  driver_id: string | null;
  pickup_address: string;
  pickup_lat: number;
  pickup_lng: number;
  destination_address: string;
  destination_lat: number;
  destination_lng: number;
  ride_type: 'economy' | 'comfort' | 'premium';
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  fare: number;
  distance_km: number;
  duration_min: number;
  driver_name: string | null;
  driver_phone: string | null;
  vehicle_info: string | null;
  created_at: string;
  completed_at: string | null;
}

export type RideType = 'economy' | 'comfort' | 'premium';

export const RIDE_TYPE_CONFIG: Record<RideType, { label: string; multiplier: number; icon: string; description: string }> = {
  economy: { label: 'Economy', multiplier: 1, icon: 'car', description: 'Affordable everyday rides' },
  comfort: { label: 'Comfort', multiplier: 1.5, icon: 'car-front', description: 'Extra legroom & newer cars' },
  premium: { label: 'Premium', multiplier: 2.5, icon: 'crown', description: 'Luxury vehicles & top drivers' },
};

export const BASE_FARE_PER_KM = 1.5;
export const BASE_FARE = 3.0;
