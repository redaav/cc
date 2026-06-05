import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import Input from '../components/Input';
import Button from '../components/Button';
import { User, Mail, Phone, Save, Car } from 'lucide-react';

export default function Profile() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [rideCount, setRideCount] = useState(0);

  useEffect(() => {
    if (!user) { navigate('/signin'); return; }
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
    }
  }, [user, profile, navigate]);

  useEffect(() => {
    if (user) {
      supabase.from('rides').select('id', { count: 'exact', head: true }).eq('user_id', user.id).then(({ count }) => {
        setRideCount(count || 0);
      });
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    setSaved(false);
    await supabase.from('profiles').update({
      full_name: fullName,
      phone: phone,
    }).eq('id', user.id);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', padding: '24px 20px' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '24px', letterSpacing: '-0.5px' }}>Profile</h1>

      <div style={{
        display: 'flex', alignItems: 'center', gap: '16px',
        padding: '20px', background: 'var(--bg)', borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border)', marginBottom: '24px',
      }}>
        <div style={{
          width: '56px', height: '56px', borderRadius: '50%',
          background: 'var(--primary-100)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '22px', fontWeight: 700, color: 'var(--primary-700)',
          flexShrink: 0,
        }}>
          {(fullName || user?.email || '?').charAt(0).toUpperCase()}
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: '16px' }}>{fullName || 'Set your name'}</div>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{user?.email}</div>
        </div>
      </div>

      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px',
      }}>
        <div style={{
          padding: '16px', background: 'var(--bg)', borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border)', textAlign: 'center',
        }}>
          <Car size={20} style={{ color: 'var(--primary-500)', marginBottom: '4px' }} />
          <div style={{ fontSize: '20px', fontWeight: 700 }}>{rideCount}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Total Rides</div>
        </div>
        <div style={{
          padding: '16px', background: 'var(--bg)', borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border)', textAlign: 'center',
        }}>
          <User size={20} style={{ color: 'var(--accent-500)', marginBottom: '4px' }} />
          <div style={{ fontSize: '20px', fontWeight: 700 }}>Active</div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Account Status</div>
        </div>
      </div>

      <div style={{
        background: 'var(--bg)', borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border)', padding: '20px', marginBottom: '24px',
      }}>
        <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>Personal Information</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="Full Name"
            value={fullName}
            onChange={e => setFullName(e.target.value)}
            icon={<User size={16} />}
            placeholder="Enter your name"
          />
          <Input
            label="Email"
            value={user?.email || ''}
            disabled
            icon={<Mail size={16} />}
            style={{ opacity: 0.6 }}
          />
          <Input
            label="Phone"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            icon={<Phone size={16} />}
            placeholder="+1 555-0123"
          />
          <Button fullWidth onClick={handleSave} disabled={saving}>
            <Save size={16} />
            {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <Button variant="danger" fullWidth onClick={async () => { await signOut(); navigate('/signin'); }}>
        Sign Out
      </Button>
    </div>
  );
}
