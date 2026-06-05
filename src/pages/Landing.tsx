import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { Car, Shield, Clock, Star, MapPin, ArrowRight } from 'lucide-react';

export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const features = [
    { icon: <Clock size={24} />, title: 'Quick Pickup', desc: 'Average pickup in under 5 minutes across the city' },
    { icon: <Shield size={24} />, title: 'Safe Rides', desc: 'Verified drivers with real-time trip tracking' },
    { icon: <Star size={24} />, title: 'Top Rated', desc: '4.8+ average driver rating from millions of rides' },
    { icon: <MapPin size={24} />, title: 'Live Tracking', desc: 'Track your ride in real-time from pickup to drop-off' },
  ];

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Hero */}
      <section style={{
        background: 'linear-gradient(135deg, var(--neutral-900) 0%, #1a3a5c 100%)',
        color: '#fff',
        padding: '80px 24px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          maxWidth: '720px',
          margin: '0 auto',
          textAlign: 'center',
          position: 'relative',
          zIndex: 1,
        }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '16px',
            background: 'var(--accent-400)', display: 'inline-flex',
            alignItems: 'center', justifyContent: 'center', marginBottom: '24px',
            boxShadow: '0 8px 24px rgba(255,193,7,0.3)',
          }}>
            <Car size={32} color="var(--neutral-900)" />
          </div>
          <h1 style={{ fontSize: '48px', fontWeight: 700, letterSpacing: '-1.5px', lineHeight: 1.1, marginBottom: '16px' }}>
            Your ride,<br />on demand
          </h1>
          <p style={{ fontSize: '18px', color: 'var(--neutral-400)', maxWidth: '480px', margin: '0 auto 32px', lineHeight: 1.6 }}>
            CityCab gets you where you need to go. Affordable, reliable, and always just a tap away.
          </p>
          <Button
            size="lg"
            onClick={() => navigate(user ? '/' : '/signin')}
            style={{ background: 'var(--accent-400)', color: 'var(--neutral-900)' }}
          >
            {user ? 'Book a Ride' : 'Get Started'} <ArrowRight size={18} />
          </Button>
        </div>

        {/* Decorative elements */}
        <div style={{
          position: 'absolute', top: '-40%', right: '-20%', width: '600px', height: '600px',
          borderRadius: '50%', background: 'rgba(43,145,255,0.08)', filter: 'blur(60px)',
        }} />
        <div style={{
          position: 'absolute', bottom: '-30%', left: '-10%', width: '400px', height: '400px',
          borderRadius: '50%', background: 'rgba(255,193,7,0.06)', filter: 'blur(40px)',
        }} />
      </section>

      {/* Features */}
      <section style={{
        maxWidth: '960px',
        margin: '0 auto',
        padding: '64px 24px',
      }}>
        <h2 style={{ fontSize: '28px', fontWeight: 700, textAlign: 'center', marginBottom: '8px', letterSpacing: '-0.5px' }}>
          Why CityCab?
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '40px', fontSize: '15px' }}>
          Built for speed, safety, and comfort
        </p>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '24px',
        }}>
          {features.map((f, i) => (
            <div
              key={i}
              className="animate-fade-in"
              style={{
                padding: '24px',
                borderRadius: 'var(--radius-lg)',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                animationDelay: `${i * 100}ms`,
              }}
            >
              <div style={{
                width: '48px', height: '48px', borderRadius: '12px',
                background: 'var(--primary-50)', color: 'var(--primary-600)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {f.icon}
              </div>
              <h3 style={{ fontWeight: 600, fontSize: '15px' }}>{f.title}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{
        background: 'var(--primary-600)',
        color: '#fff',
        padding: '64px 24px',
        textAlign: 'center',
      }}>
        <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '12px' }}>Ready to ride?</h2>
        <p style={{ opacity: 0.8, marginBottom: '24px', fontSize: '15px' }}>Sign up and get your first ride free</p>
        <Button
          size="lg"
          onClick={() => navigate(user ? '/' : '/signin')}
          style={{ background: '#fff', color: 'var(--primary-600)' }}
        >
          Start Now <ArrowRight size={18} />
        </Button>
      </section>
    </div>
  );
}
