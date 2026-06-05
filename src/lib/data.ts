export const MOCK_LOCATIONS = [
  { address: 'Central Station, Downtown', lat: 40.7128, lng: -74.006 },
  { address: 'Airport Terminal 1', lat: 40.6413, lng: -73.7781 },
  { address: 'City Mall, 5th Avenue', lat: 40.758, lng: -73.9855 },
  { address: 'University Campus', lat: 40.7295, lng: -73.9965 },
  { address: 'Harbor View Hotel', lat: 40.7061, lng: -74.0133 },
  { address: 'Tech Park, Innovation Drive', lat: 40.7433, lng: -73.9903 },
  { address: 'Riverside Apartments', lat: 40.7231, lng: -73.9987 },
  { address: 'Grand Hospital, Medical Blvd', lat: 40.7355, lng: -73.9776 },
  { address: 'Sunset Beach Club', lat: 40.6943, lng: -73.9712 },
  { address: 'Financial District, Wall St', lat: 40.7074, lng: -74.0113 },
  { address: 'Central Park West', lat: 40.7812, lng: -73.9665 },
  { address: 'Brooklyn Bridge Plaza', lat: 40.7061, lng: -73.9969 },
];

export const MOCK_DRIVERS = [
  { name: 'Michael Chen', phone: '+1 555-0101', vehicle: 'Toyota Camry 2023', plate: 'ABC 1234' },
  { name: 'Sarah Williams', phone: '+1 555-0102', vehicle: 'Honda Accord 2024', plate: 'DEF 5678' },
  { name: 'James Rodriguez', phone: '+1 555-0103', vehicle: 'BMW 3 Series 2023', plate: 'GHI 9012' },
  { name: 'Emily Park', phone: '+1 555-0104', vehicle: 'Mercedes E-Class 2024', plate: 'JKL 3456' },
  { name: 'David Thompson', phone: '+1 555-0105', vehicle: 'Tesla Model 3 2024', plate: 'MNO 7890' },
];

export function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function getRandomDriver() {
  return MOCK_DRIVERS[Math.floor(Math.random() * MOCK_DRIVERS.length)];
}
