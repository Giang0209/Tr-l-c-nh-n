import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout, Field } from '../components/AuthLayout';

export default function RegisterPage({ onSwitch }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (form.password !== form.confirm) return setErr('Mật khẩu xác nhận không khớp');
    try { await register(form); } catch (x) { setErr(x.message); }
  };

  return (
    <AuthLayout
      subtitle="Bắt đầu hành trình quản lý công việc thông minh & nhẹ nhàng!"
      title="Tạo tài khoản mới"
      footer={<>Đã có tài khoản? <a href="#" onClick={(e) => { e.preventDefault(); onSwitch(); }}>Đăng nhập ngay</a></>}
    >
      <form onSubmit={submit}>
        <Field label="Họ và tên" icon="user" placeholder="Nguyễn Văn A" value={form.name} onChange={set('name')} required />
        <Field label="Email" icon="mail" type="email" placeholder="example@gmail.com" value={form.email} onChange={set('email')} required />
        <Field label="Mật khẩu" icon="lock" type="password" placeholder="Ít nhất 6 ký tự" minLength={6} value={form.password} onChange={set('password')} required />
        <Field label="Xác nhận mật khẩu" icon="lock" type="password" placeholder="Nhập lại mật khẩu" value={form.confirm} onChange={set('confirm')} required />
        <div className="err">{err}</div>
        <button className="btn primary submit" type="submit">Đăng ký tài khoản</button>
      </form>
    </AuthLayout>
  );
}

