import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { RideType, Ride } from '../lib/types';
import { RIDE_TYPE_CONFIG, BASE_FARE, BASE_FARE_PER_KM } from '../lib/types';
import { MOCK_LOCATIONS, calculateDistance, getRandomDriver } from '../lib/data';
import MapView from '../components/MapView';
import RideTypeSelector from '../components/RideTypeSelector';
import Button from '../components/Button';
import { MapPin, Navigation, Search, X, ChevronDown, ChevronUp } from 'lucide-react';

type Step = 'search' | 'confirm' | 'matching' | 'tracking' | 'complete';

interface LocationItem {
  address: string;
  lat: number;
  lng: number;
}

export default function BookRide() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('search');
  const [pickup, setPickup] = useState<LocationItem | null>(null);
  const [destination, setDestination] = useState<LocationItem | null>(null);
  const [rideType, setRideType] = useState<RideType>('economy');
  const [pickupQuery, setPickupQuery] = useState('');
  const [destQuery, setDestQuery] = useState('');
  const [showPickupDropdown, setShowPickupDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(true);
  const [currentRide, setCurrentRide] = useState<Ride | null>(null);
  const [driverLocation, setDriverLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [eta, setEta] = useState(0);
  const matchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const trackTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!user) navigate('/signin');
  }, [user, navigate]);

  useEffect(() => {
    return () => {
      if (matchTimerRef.current) clearTimeout(matchTimerRef.current);
      if (trackTimerRef.current) clearInterval(trackTimerRef.current);
    };
  }, []);

  const distanceKm = pickup && destination
    ? calculateDistance(pickup.lat, pickup.lng, destination.lat, destination.lng)
    : 0;

  const fareEstimates: Record<RideType, number> = {
    economy: +(BASE_FARE + distanceKm * BASE_FARE_PER_KM).toFixed(2),
    comfort: +(BASE_FARE + distanceKm * BASE_FARE_PER_KM * RIDE_TYPE_CONFIG.comfort.multiplier).toFixed(2),
    premium: +(BASE_FARE + distanceKm * BASE_FARE_PER_KM * RIDE_TYPE_CONFIG.premium.multiplier).toFixed(2),
  };

  const durationMin = Math.max(5, Math.round(distanceKm * 3));

  const filteredPickups = MOCK_LOCATIONS.filter(l =>
    l.address.toLowerCase().includes(pickupQuery.toLowerCase())
  );
  const filteredDests = MOCK_LOCATIONS.filter(l =>
    l.address.toLowerCase().includes(destQuery.toLowerCase())
  );

  function handleSearch() {
    if (pickup && destination) {
      setStep('confirm');
      setMapExpanded(false);
    }
  }

  async function handleConfirmRide() {
    if (!user || !pickup || !destination) return;
    setStep('matching');

    const driver = getRandomDriver();

    const { data, error } = await supabase.from('rides').insert({
      user_id: user.id,
      pickup_address: pickup.address,
      pickup_lat: pickup.lat,
      pickup_lng: pickup.lng,
      destination_address: destination.address,
      destination_lat: destination.lat,
      destination_lng: destination.lng,
      ride_type: rideType,
      status: 'pending',
      fare: fareEstimates[rideType],
      distance_km: +distanceKm.toFixed(2),
      duration_min: durationMin,
    }).select().single();

    if (error) {
      console.error('Failed to create ride:', error);
      setStep('search');
      return;
    }

    setCurrentRide(data);

    // Simulate driver matching (2-4 seconds)
    matchTimerRef.current = setTimeout(() => {
      if (!data) return;
      const updatedRide = {
        ...data,
        status: 'accepted' as const,
        driver_name: driver.name,
        driver_phone: driver.phone,
        vehicle_info: `${driver.vehicle} - ${driver.plate}`,
      };
      setCurrentRide(updatedRide);
      supabase.from('rides').update({
        status: 'accepted',
        driver_name: driver.name,
        driver_phone: driver.phone,
        vehicle_info: `${driver.vehicle} - ${driver.plate}`,
      }).eq('id', data.id).then(() => {});

      // Set driver approaching from nearby
      setDriverLocation({
        lat: pickup.lat + (Math.random() - 0.5) * 0.01,
        lng: pickup.lng + (Math.random() - 0.5) * 0.01,
      });
      setEta(Math.floor(Math.random() * 4) + 2);

      setStep('tracking');

      // Simulate driver moving toward pickup, then to destination
      let phase: 'to_pickup' | 'to_dest' = 'to_pickup';
      let progress = 0;

      trackTimerRef.current = setInterval(() => {
        progress += 0.03;
        if (progress >= 1) {
          if (phase === 'to_pickup') {
            phase = 'to_dest';
            progress = 0;
            supabase.from('rides').update({ status: 'in_progress' }).eq('id', data.id).then(() => {});
            setCurrentRide(prev => prev ? { ...prev, status: 'in_progress' } : null);
          } else {
            clearInterval(trackTimerRef.current!);
            supabase.from('rides').update({ status: 'completed', completed_at: new Date().toISOString() }).eq('id', data.id).then(() => {});
            setCurrentRide(prev => prev ? { ...prev, status: 'completed' } : null);
            setStep('complete');
          }
        }

        const target = phase === 'to_pickup' ? pickup : destination;
        const start = phase === 'to_pickup'
          ? { lat: pickup.lat + (Math.random() - 0.5) * 0.01, lng: pickup.lng + (Math.random() - 0.5) * 0.01 }
          : pickup;

        setDriverLocation({
          lat: start.lat + (target.lat - start.lat) * progress,
          lng: start.lng + (target.lng - start.lng) * progress,
        });
      }, 500);
    }, 2500);
  }

  function handleNewRide() {
    setStep('search');
    setPickup(null);
    setDestination(null);
    setPickupQuery('');
    setDestQuery('');
    setCurrentRide(null);
    setDriverLocation(null);
    setMapExpanded(true);
  }

  function handleCancelRide() {
    if (currentRide) {
      supabase.from('rides').update({ status: 'cancelled' }).eq('id', currentRide.id).then(() => {});
    }
    if (trackTimerRef.current) clearInterval(trackTimerRef.current);
    handleNewRide();
  }

  // Search step
  if (step === 'search') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
        {/* Map */}
        <div style={{
          flex: mapExpanded ? 1 : '0 0 200px',
          transition: 'flex 0.4s ease',
          position: 'relative',
          overflow: 'hidden',
          background: '#1a2332',
        }}>
          <MapView pickup={pickup} destination={destination} />
          <button
            onClick={() => setMapExpanded(!mapExpanded)}
            style={{
              position: 'absolute', bottom: '12px', right: '12px',
              width: '36px', height: '36px', borderRadius: '50%',
              background: 'var(--bg)', boxShadow: 'var(--shadow-md)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--neutral-700)',
            }}
          >
            {mapExpanded ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </button>
        </div>

        {/* Search panel */}
        <div style={{
          padding: '20px 20px 24px',
          background: 'var(--bg)',
          borderRadius: '20px 20px 0 0',
          marginTop: '-20px',
          position: 'relative',
          zIndex: 2,
          boxShadow: '0 -4px 20px rgba(0,0,0,0.08)',
        }}>
          <div style={{
            width: '40px', height: '4px', borderRadius: '2px',
            background: 'var(--neutral-300)', margin: '0 auto 16px',
          }} />

          <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Where to?</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Pickup input */}
            <div style={{ position: 'relative' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                background: 'var(--neutral-50)', borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)', padding: '0 12px',
              }}>
                <div style={{
                  width: '10px', height: '10px', borderRadius: '50%',
                  background: 'var(--success-500)', flexShrink: 0,
                }} />
                <input
                  placeholder="Pickup location"
                  value={pickup ? pickup.address : pickupQuery}
                  onChange={e => { setPickupQuery(e.target.value); setShowPickupDropdown(true); if (pickup) setPickup(null); }}
                  onFocus={() => setShowPickupDropdown(true)}
                  style={{
                    flex: 1, border: 'none', background: 'none', padding: '12px 0',
                    fontSize: '14px', outline: 'none', color: 'var(--text)',
                  }}
                />
                {pickup && (
                  <button onClick={() => { setPickup(null); setPickupQuery(''); }} style={{ color: 'var(--neutral-400)' }}>
                    <X size={16} />
                  </button>
                )}
              </div>
              {showPickupDropdown && !pickup && filteredPickups.length > 0 && (
                <div style={{
                  position: 'absolute', top: '100%', left: 0, right: 0,
                  background: 'var(--bg)', borderRadius: '0 0 var(--radius-md) var(--radius-md)',
                  border: '1px solid var(--border)', borderTop: 'none',
                  maxHeight: '200px', overflow: 'auto', zIndex: 10,
                  boxShadow: 'var(--shadow-md)',
                }}>
                  {filteredPickups.map((loc, i) => (
                    <button
                      key={i}
                      onClick={() => { setPickup(loc); setPickupQuery(loc.address); setShowPickupDropdown(false); }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '10px 12px', width: '100%', textAlign: 'left',
                        transition: 'var(--transition)',
                        borderBottom: i < filteredPickups.length - 1 ? '1px solid var(--neutral-100)' : 'none',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--neutral-50)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <MapPin size={14} style={{ color: 'var(--neutral-400)', flexShrink: 0 }} />
                      <span style={{ fontSize: '13px' }}>{loc.address}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Destination input */}
            <div style={{ position: 'relative' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                background: 'var(--neutral-50)', borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)', padding: '0 12px',
              }}>
                <div style={{
                  width: '10px', height: '10px', borderRadius: '50%',
                  background: 'var(--error-500)', flexShrink: 0,
                }} />
                <input
                  placeholder="Where to?"
                  value={destination ? destination.address : destQuery}
                  onChange={e => { setDestQuery(e.target.value); setShowDestDropdown(true); if (destination) setDestination(null); }}
                  onFocus={() => setShowDestDropdown(true)}
                  style={{
                    flex: 1, border: 'none', background: 'none', padding: '12px 0',
                    fontSize: '14px', outline: 'none', color: 'var(--text)',
                  }}
                />
                {destination && (
                  <button onClick={() => { setDestination(null); setDestQuery(''); }} style={{ color: 'var(--neutral-400)' }}>
                    <X size={16} />
                  </button>
                )}
              </div>
              {showDestDropdown && !destination && filteredDests.length > 0 && (
                <div style={{
                  position: 'absolute', top: '100%', left: 0, right: 0,
                  background: 'var(--bg)', borderRadius: '0 0 var(--radius-md) var(--radius-md)',
                  border: '1px solid var(--border)', borderTop: 'none',
                  maxHeight: '200px', overflow: 'auto', zIndex: 10,
                  boxShadow: 'var(--shadow-md)',
                }}>
                  {filteredDests.map((loc, i) => (
                    <button
                      key={i}
                      onClick={() => { setDestination(loc); setDestQuery(loc.address); setShowDestDropdown(false); }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '10px 12px', width: '100%', textAlign: 'left',
                        transition: 'var(--transition)',
                        borderBottom: i < filteredDests.length - 1 ? '1px solid var(--neutral-100)' : 'none',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--neutral-50)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <Navigation size={14} style={{ color: 'var(--neutral-400)', flexShrink: 0 }} />
                      <span style={{ fontSize: '13px' }}>{loc.address}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {pickup && destination && (
            <div className="animate-fade-in" style={{ marginTop: '16px' }}>
              <RideTypeSelector selected={rideType} onSelect={setRideType} fareEstimates={fareEstimates} />
            </div>
          )}

          <Button
            fullWidth
            size="lg"
            onClick={handleSearch}
            disabled={!pickup || !destination}
            style={{ marginTop: '16px' }}
          >
            <Search size={18} />
            {pickup && destination ? `Confirm Route - $${fareEstimates[rideType].toFixed(2)}` : 'Select pickup & destination'}
          </Button>
        </div>
      </div>
    );
  }

  // Confirm step
  if (step === 'confirm') {
    return (
      <div style={{ padding: '24px', maxWidth: '560px', margin: '0 auto' }}>
        <div className="animate-slide-up">
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px' }}>Confirm your ride</h2>

          <div style={{
            borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '20px',
            height: '200px', background: '#1a2332',
          }}>
            <MapView pickup={pickup} destination={destination} />
          </div>

          <div style={{
            background: 'var(--bg)', borderRadius: 'var(--radius-lg)',
            padding: '16px', border: '1px solid var(--border)', marginBottom: '16px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--success-500)' }} />
              <span style={{ fontSize: '14px' }}>{pickup?.address}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--error-500)' }} />
              <span style={{ fontSize: '14px' }}>{destination?.address}</span>
            </div>
          </div>

          <RideTypeSelector selected={rideType} onSelect={setRideType} fareEstimates={fareEstimates} />

          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '16px', background: 'var(--bg)', borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border)', marginTop: '16px', marginBottom: '20px',
          }}>
            <div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Estimated fare</div>
              <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--primary-600)' }}>
                ${fareEstimates[rideType].toFixed(2)}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                {distanceKm.toFixed(1)} km &middot; ~{durationMin} min
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <Button variant="secondary" fullWidth onClick={() => { setStep('search'); setMapExpanded(true); }}>
              Back
            </Button>
            <Button fullWidth size="lg" onClick={handleConfirmRide}>
              Book Ride
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Matching step
  if (step === 'matching') {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '40px 24px', height: '100%', textAlign: 'center',
      }}>
        <div className="animate-slide-up">
          <div style={{
            width: '80px', height: '80px', borderRadius: '50%',
            background: 'var(--primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 24px', position: 'relative',
          }}>
            <div style={{
              position: 'absolute', inset: '-8px', borderRadius: '50%',
              border: '3px solid var(--primary-200)',
              animation: 'spin 2s linear infinite',
              borderTopColor: 'var(--primary-600)',
            }} />
            <MapPin size={32} style={{ color: 'var(--primary-600)' }} />
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Finding your driver</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
            Matching you with a nearby driver...
          </p>
          <Button variant="ghost" onClick={handleCancelRide}>Cancel</Button>
        </div>
      </div>
    );
  }

  // Tracking step
  if (step === 'tracking' && currentRide) {
    const isEnRoute = currentRide.status === 'in_progress';
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ flex: 1, position: 'relative', background: '#1a2332' }}>
          <MapView pickup={pickup} destination={destination} driverLocation={driverLocation} />
          <div style={{
            position: 'absolute', top: '16px', left: '16px', right: '16px',
            background: 'var(--bg)', borderRadius: 'var(--radius-md)',
            padding: '12px 16px', boxShadow: 'var(--shadow-md)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div>
              <div style={{
                fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px',
                color: isEnRoute ? 'var(--success-500)' : 'var(--accent-500)',
              }}>
                {isEnRoute ? 'En Route' : 'Driver Approaching'}
              </div>
              <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '2px' }}>
                {isEnRoute ? `Heading to ${destination?.address}` : `${eta} min away`}
              </div>
            </div>
            <div style={{
              padding: '6px 12px', borderRadius: '20px',
              background: isEnRoute ? 'var(--success-50)' : 'var(--accent-50)',
              fontSize: '12px', fontWeight: 600,
              color: isEnRoute ? 'var(--success-700)' : 'var(--accent-700)',
            }}>
              {isEnRoute ? 'In Progress' : 'Arriving Soon'}
            </div>
          </div>
        </div>

        <div style={{
          padding: '20px',
          background: 'var(--bg)',
          borderRadius: '20px 20px 0 0',
          marginTop: '-20px',
          position: 'relative',
          zIndex: 2,
          boxShadow: '0 -4px 20px rgba(0,0,0,0.08)',
        }}>
          <div style={{
            width: '40px', height: '4px', borderRadius: '2px',
            background: 'var(--neutral-300)', margin: '0 auto 16px',
          }} />

          <div style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            padding: '12px', background: 'var(--neutral-50)', borderRadius: 'var(--radius-md)',
            marginBottom: '16px',
          }}>
            <div style={{
              width: '44px', height: '44px', borderRadius: '50%',
              background: 'var(--primary-100)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '18px', fontWeight: 700, color: 'var(--primary-700)',
            }}>
              {currentRide.driver_name?.charAt(0) || 'D'}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '14px' }}>{currentRide.driver_name}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{currentRide.vehicle_info}</div>
            </div>
            <div style={{
              padding: '8px', borderRadius: '50%', background: 'var(--success-50)',
              color: 'var(--success-700)', display: 'flex',
            }}>
              <MapPin size={18} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
            <div style={{ flex: 1, padding: '10px', background: 'var(--neutral-50)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Fare</div>
              <div style={{ fontWeight: 700, fontSize: '16px' }}>${currentRide.fare.toFixed(2)}</div>
            </div>
            <div style={{ flex: 1, padding: '10px', background: 'var(--neutral-50)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Distance</div>
              <div style={{ fontWeight: 700, fontSize: '16px' }}>{currentRide.distance_km.toFixed(1)} km</div>
            </div>
            <div style={{ flex: 1, padding: '10px', background: 'var(--neutral-50)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>ETA</div>
              <div style={{ fontWeight: 700, fontSize: '16px' }}>~{currentRide.duration_min} min</div>
            </div>
          </div>

          <Button variant="danger" fullWidth onClick={handleCancelRide}>Cancel Ride</Button>
        </div>
      </div>
    );
  }

  // Complete step
  if (step === 'complete') {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '40px 24px', height: '100%', textAlign: 'center',
      }}>
        <div className="animate-slide-up">
          <div style={{
            width: '72px', height: '72px', borderRadius: '50%',
            background: 'var(--success-50)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px',
          }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--success-500)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '4px' }}>Ride Completed!</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
            You arrived at {destination?.address}
          </p>

          <div style={{
            background: 'var(--bg)', borderRadius: 'var(--radius-lg)',
            padding: '20px', border: '1px solid var(--border)',
            width: '320px', margin: '0 auto 24px', textAlign: 'left',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Total Fare</span>
              <span style={{ fontWeight: 700, fontSize: '20px', color: 'var(--primary-600)' }}>${currentRide?.fare.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Distance</span>
              <span style={{ fontSize: '13px' }}>{currentRide?.distance_km.toFixed(1)} km</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Duration</span>
              <span style={{ fontSize: '13px' }}>~{currentRide?.duration_min} min</span>
            </div>
          </div>

          <Button fullWidth size="lg" onClick={handleNewRide} style={{ maxWidth: '320px' }}>
            Book Another Ride
          </Button>
        </div>
      </div>
    );
  }

  return null;
}
