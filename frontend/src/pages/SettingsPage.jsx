import { useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Field } from '../components/AuthLayout';
import Icon from '../components/Icon';

function Msg({ m }) {
  return <div className={`msg ${m.ok ? 'ok' : 'bad'}`}>{m.text}</div>;
}

// Nén & cắt vuông ảnh về 256x256 JPEG để lưu gọn trong DB
function resizeAvatar(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không đọc được ảnh'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Tệp không phải ảnh hợp lệ'));
      img.onload = () => {
        const size = 256;
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        canvas.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function SettingsPage() {
  const { user, updateProfile, changePassword } = useAuth();
  const [p, setP] = useState({ name: user.name, birthday: user.birthday, gender: user.gender, phone: user.phone });
  const [pm, setPm] = useState({});
  const [s, setS] = useState({ current: '', password: '', confirm: '' });
  const [sm, setSm] = useState({});
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const setPf = (k) => (e) => setP({ ...p, [k]: e.target.value });
  const setSf = (k) => (e) => setS({ ...s, [k]: e.target.value });

  const pickAvatar = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return setPm({ ok: false, text: 'Vui lòng chọn tệp ảnh' });
    setUploading(true);
    setPm({});
    try {
      const dataUrl = await resizeAvatar(file);
      await updateProfile({ ...p, avatar: dataUrl });
      setPm({ ok: true, text: 'Đã cập nhật ảnh đại diện' });
    } catch (x) {
      setPm({ ok: false, text: x.message });
    } finally {
      setUploading(false);
    }
  };

  const removeAvatar = async () => {
    setUploading(true);
    try {
      await updateProfile({ ...p, avatar: '' });
      setPm({ ok: true, text: 'Đã xóa ảnh đại diện' });
    } catch (x) {
      setPm({ ok: false, text: x.message });
    } finally {
      setUploading(false);
    }
  };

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
          <div className="avatar-wrap">
            <button type="button" className="big-avatar" onClick={() => fileRef.current?.click()} disabled={uploading} title="Đổi ảnh đại diện">
              {user.avatar ? <img src={user.avatar} alt={user.name} /> : user.name.charAt(0).toUpperCase()}
            </button>
            <button type="button" className="avatar-cam" onClick={() => fileRef.current?.click()} disabled={uploading} title="Chọn ảnh mới">
              <Icon n="camera" size={14} />
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pickAvatar} />
          </div>
          <span className="sec-ico"><Icon n="user" size={18} /></span>
          <div className="sec-title">
            <h3>Thông tin cá nhân</h3>
            {user.avatar && (
              <button type="button" className="link-btn" onClick={removeAvatar} disabled={uploading}>Xóa ảnh đại diện</button>
            )}
          </div>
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
