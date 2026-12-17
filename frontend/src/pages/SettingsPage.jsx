import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Field } from '../components/AuthLayout';
import Icon from '../components/Icon';

function Msg({ m }) {
  return <div className={`msg ${m.ok ? 'ok' : 'bad'}`}>{m.text}</div>;
}

export default function SettingsPage() {
  const { user, updateProfile, changePassword } = useAuth();
  const [p, setP] = useState({ name: user.name, birthday: user.birthday, gender: user.gender, phone: user.phone });
  const [pm, setPm] = useState({});
  const [s, setS] = useState({ current: '', password: '', confirm: '' });
  const [sm, setSm] = useState({});

  const setPf = (k) => (e) => setP({ ...p, [k]: e.target.value });
  const setSf = (k) => (e) => setS({ ...s, [k]: e.target.value });

  const saveProfile = async (e) => {
    e.preventDefault();
    try { await updateProfile(p); setPm({ ok: true, text: 'Đã lưu thông tin' }); }
    catch (x) { setPm({ ok: false, text: x.message }); }
  };
  const savePassword = async (e) => {
    e.preventDefault();
    if (s.password !== s.confirm) return setSm({ ok: false, text: 'Mật khẩu xác nhận không khớp' });
    try {
      await changePassword({ current: s.current, password: s.password });
      setS({ current: '', password: '', confirm: '' });
      setSm({ ok: true, text: 'Đã đổi mật khẩu' });
    } catch (x) { setSm({ ok: false, text: x.message }); }
  };

  return (
    <div className="settings">
      <h1>Cài đặt</h1>
      <p className="muted sub">Quản lý thông tin cá nhân và bảo mật tài khoản của bạn</p>

      <form className="card sec" onSubmit={saveProfile}>
        <div className="sec-head">
          <div className="big-avatar">{user.name.charAt(0).toUpperCase()}</div>
          <span className="sec-ico"><Icon n="user" size={18} /></span>
          <h3>Thông tin cá nhân</h3>
        </div>
        <div className="form-grid">
          <Field label="Họ và tên" icon="user" value={p.name} onChange={setPf('name')} required />
          <Field label="Gmail" icon="mail" value={user.email} disabled />
          <Field label="Ngày tháng năm sinh" icon="calendar" type="date" value={p.birthday} onChange={setPf('birthday')} />
          <Field label="Giới tính" icon="user" as="select" value={p.gender} onChange={setPf('gender')}
            options={[{ value: '', label: 'Chưa chọn' }, { value: 'Nam', label: 'Nam' }, { value: 'Nữ', label: 'Nữ' }, { value: 'Khác', label: 'Khác' }]} />
          <div className="span2">
            <Field label="Số điện thoại (SĐT)" icon="phone" placeholder="Vd: 0912345678" value={p.phone} onChange={setPf('phone')} />
          </div>
        </div>
        <div className="sec-foot">
          <Msg m={pm} />
          <button className="btn primary" type="submit">Lưu thông tin</button>
        </div>
      </form>

      <form className="card sec secure" onSubmit={savePassword}>
        <div className="sec-head">
          <span className="sec-ico white"><Icon n="shield" size={18} /></span>
          <h3>Bảo mật &amp; Đổi mật khẩu</h3>
        </div>
        <div className="form-grid three">
          <Field label="Mật khẩu hiện tại" icon="lock" type="password" placeholder="Nhập mật khẩu hiện tại" value={s.current} onChange={setSf('current')} required />
          <Field label="Mật khẩu mới" icon="lock" type="password" placeholder="Ít nhất 6 ký tự" minLength={6} value={s.password} onChange={setSf('password')} required />
          <Field label="Xác nhận mật khẩu" icon="lock" type="password" placeholder="Nhập lại mật khẩu mới" value={s.confirm} onChange={setSf('confirm')} required />
        </div>
        <div className="sec-foot">
          <Msg m={sm} />
          <button className="btn primary" type="submit">Cập nhật mật khẩu</button>
        </div>
      </form>
    </div>
  );
}
