CREATE TABLE rides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  driver_id UUID REFERENCES profiles(id),
  pickup_address TEXT NOT NULL,
  pickup_lat DOUBLE PRECISION NOT NULL,
  pickup_lng DOUBLE PRECISION NOT NULL,
  destination_address TEXT NOT NULL,
  destination_lat DOUBLE PRECISION NOT NULL,
  destination_lng DOUBLE PRECISION NOT NULL,
  ride_type TEXT NOT NULL DEFAULT 'economy',
  status TEXT NOT NULL DEFAULT 'pending',
  fare DOUBLE PRECISION NOT NULL DEFAULT 0,
  distance_km DOUBLE PRECISION NOT NULL DEFAULT 0,
  duration_min INTEGER NOT NULL DEFAULT 0,
  driver_name TEXT,
  driver_phone TEXT,
  vehicle_info TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ
);

ALTER TABLE rides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_rides" ON rides FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_rides" ON rides FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_rides" ON rides FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_rides" ON rides FOR DELETE
  TO authenticated USING (auth.uid() = user_id);
