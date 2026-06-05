import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Ride } from '../lib/types';
import { Car, MapPin, Clock, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import Button from '../components/Button';

export default function RideHistory() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/signin'); return; }
    fetchRides();
  }, [user, navigate]);

  async function fetchRides() {
    if (!user) return;
    const { data } = await supabase
      .from('rides')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setRides(data || []);
    setLoading(false);
  }

  const statusColors: Record<string, { bg: string; text: string }> = {
    completed: { bg: 'var(--success-50)', text: 'var(--success-700)' },
    in_progress: { bg: 'var(--primary-50)', text: 'var(--primary-700)' },
    accepted: { bg: 'var(--accent-50)', text: 'var(--accent-700)' },
    pending: { bg: 'var(--neutral-100)', text: 'var(--neutral-600)' },
    cancelled: { bg: 'var(--error-50)', text: 'var(--error-700)' },
  };

  const statusLabels: Record<string, string> = {
    completed: 'Completed',
    in_progress: 'In Progress',
    accepted: 'Accepted',
    pending: 'Pending',
    cancelled: 'Cancelled',
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '40px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '40px', height: '40px', border: '3px solid var(--neutral-200)',
            borderTopColor: 'var(--primary-600)', borderRadius: '50%',
            animation: 'spin 1s linear infinite', margin: '0 auto 12px',
          }} />
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Loading rides...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', padding: '24px 20px' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px', letterSpacing: '-0.5px' }}>My Rides</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
        {rides.length} ride{rides.length !== 1 ? 's' : ''} total
      </p>

      {rides.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 24px',
          background: 'var(--bg)', borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border)',
        }}>
          <Car size={40} style={{ color: 'var(--neutral-300)', marginBottom: '12px' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>No rides yet</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '20px' }}>
            Book your first ride to get started
          </p>
          <Button onClick={() => navigate('/')}>Book a Ride</Button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {rides.map((ride, i) => {
            const sc = statusColors[ride.status] || statusColors.pending;
            const date = new Date(ride.created_at);
            return (
              <div
                key={ride.id}
                className="animate-fade-in"
                style={{
                  background: 'var(--bg)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border)',
                  padding: '16px',
                  animationDelay: `${i * 50}ms`,
                  transition: 'var(--transition)',
                  cursor: ride.status === 'in_progress' || ride.status === 'accepted' ? 'pointer' : 'default',
                }}
                onClick={() => {
                  if (ride.status === 'in_progress' || ride.status === 'accepted') navigate('/');
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary-300)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{
                      padding: '4px 10px', borderRadius: '20px',
                      background: sc.bg, color: sc.text,
                      fontSize: '11px', fontWeight: 600,
                    }}>
                      {statusLabels[ride.status]}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {date.toLocaleDateString()} at {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <span style={{ fontWeight: 700, fontSize: '16px' }}>${ride.fare.toFixed(2)}</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ArrowUpRight size={14} style={{ color: 'var(--success-500)', flexShrink: 0 }} />
                    <span style={{ fontSize: '13px' }}>{ride.pickup_address}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ArrowDownRight size={14} style={{ color: 'var(--error-500)', flexShrink: 0 }} />
                    <span style={{ fontSize: '13px' }}>{ride.destination_address}</span>
                  </div>
                </div>

                <div style={{
                  display: 'flex', gap: '16px', marginTop: '12px', paddingTop: '12px',
                  borderTop: '1px solid var(--neutral-100)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    <MapPin size={12} /> {ride.distance_km.toFixed(1)} km
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    <Clock size={12} /> ~{ride.duration_min} min
                  </div>
                  <div style={{
                    padding: '2px 8px', borderRadius: '4px',
                    background: 'var(--neutral-100)', fontSize: '11px',
                    fontWeight: 500, textTransform: 'capitalize',
                  }}>
                    {ride.ride_type}
                  </div>
                  {ride.driver_name && (
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      Driver: {ride.driver_name}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
