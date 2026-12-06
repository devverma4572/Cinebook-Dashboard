
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';

export default function SuperAdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');



const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  setError('');

  try {
    const normalizedEmail = email.trim().toLowerCase();

    const { data, error: loginError } =
      await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

    if (loginError) {
      console.error('Supabase authentication error:', loginError);
      setError(loginError.message);
      return;
    }

    if (!data.user) {
      setError('Authentication succeeded but no user was returned.');
      return;
    }

    console.log('Authenticated user:', data.user.id);

    const { data: admin, error: adminError } = await supabase
      .from('platform_admins')
      .select('user_id')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (adminError) {
      console.error('Admin verification error:', adminError);
      setError(adminError.message);
      await supabase.auth.signOut();
      return;
    }

    if (!admin) {
      await supabase.auth.signOut();
      setError('Access denied. This account is not a Super Admin.');
      return;
    }

    navigate('/admin', { replace: true });
  } catch (err) {
    console.error('Unexpected login error:', err);
    setError('Something went wrong during login.');
  } finally {
    setLoading(false);
  }
};

}