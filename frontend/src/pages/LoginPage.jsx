import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout, Field } from '../components/AuthLayout';

export default function LoginPage({ onSwitch }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try { await login(form); } catch (x) { setErr(x.message); }
  };

  return (
    <AuthLayout
      subtitle="Chào mừng bạn trở lại với trợ lý cá nhân của mình!"
      title="Đăng nhập tài khoản"
      footer={<>Chưa có tài khoản? <a href="#" onClick={(e) => { e.preventDefault(); onSwitch(); }}>Đăng ký ngay</a></>}
    >
      <form onSubmit={submit}>
        <Field label="Email" icon="mail" type="email" placeholder="example@gmail.com" value={form.email} onChange={set('email')} required />
        <Field label="Mật khẩu" icon="lock" type="password" placeholder="Nhập mật khẩu" value={form.password} onChange={set('password')} required />
        <div className="err">{err}</div>
        <button className="btn primary submit" type="submit">Đăng nhập</button>
      </form>
    </AuthLayout>
  );
}

