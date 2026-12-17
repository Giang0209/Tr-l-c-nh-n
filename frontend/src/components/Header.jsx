import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotif } from '../context/NotifContext';
import { subscribeDevicePush, syncPushIfGranted } from '../utils/push';
import { testPush } from '../api/push.api';
import Icon from './Icon';

const DAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const p2 = (n) => String(n).padStart(2, '0');

export default function Header({ go }) {
  const { user, logout } = useAuth();
  const { items, unread, markAllRead, clear } = useNotif();
  const [bellOpen, setBellOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(new Date());
  const [perm, setPerm] = useState('Notification' in window ? Notification.permission : 'denied');
  const [pushMsg, setPushMsg] = useState('');

  useEffect(() => {
    syncPushIfGranted();
    const t = setInterval(() => setNow(new Date()), 1000);
    const close = (e) => { if (!e.target.closest('.user')) setOpen(false); if (!e.target.closest('.bell-wrap')) setBellOpen(false); };
    document.addEventListener('click', close);
    return () => { clearInterval(t); document.removeEventListener('click', close); };
  }, []);

  const enableNotify = async () => {
    setPushMsg('');
    try {
      await subscribeDevicePush();
      setPerm('granted');
      setPushMsg('Đã bật thông báo màn hình khóa!');
    } catch (e) {
      setPerm('Notification' in window ? Notification.permission : 'denied');
      setPushMsg(e.message);
    }
  };

  const sendTest = async () => {
    setPushMsg('');
    try {
      await subscribeDevicePush();
      await testPush();
      setPushMsg('Đã gửi thông báo thử!');
    } catch (e) {
      setPushMsg(e.message);
    }
  };

  return (
    <header className="topbar">
      <div className="greet" onClick={() => go('/')} title="Về trang chủ">
        <span className="greet-icon"><Icon n="sun" size={18} /></span>
        <span>Chào bạn, <b>{user.name}</b>!</span>
      </div>
      <div className="head-right">
        <div className="chip-pill hide-sm">
          <Icon n="calendar" size={15} />
          {DAYS[now.getDay()]}, {p2(now.getDate())}/{p2(now.getMonth() + 1)}/{now.getFullYear()}
          <i className="sep" />
          <span className="clock"><Icon n="clock" size={15} />{p2(now.getHours())}:{p2(now.getMinutes())}:{p2(now.getSeconds())}</span>
        </div>
        <div className="bell-wrap">
          <button className={`bell ${unread ? 'ring' : ''}`} onClick={() => setBellOpen(!bellOpen)} title="Thông báo">
            <Icon n="bell" size={18} />
            {unread > 0 && <i className="badge">{unread > 9 ? '9+' : unread}</i>}
          </button>
          {bellOpen && (
            <div className="notif">
              <div className="notif-head">
                <b>Thông báo nhắc nhở</b>
                {items.length > 0 && (
                  <span>
                    {unread > 0 && <button onClick={markAllRead}>Đã đọc</button>}
                    <button onClick={clear}>Xóa</button>
                  </span>
                )}
              </div>
              <div className="notif-list">
                {items.length === 0 && <div className="empty-msg">Chưa có nhắc nhở nào</div>}
                {items.map((n) => (
                  <div key={n.id} className={`notif-item ${n.read ? '' : 'new'}`}>
                    <span className="n-ico"><Icon n="bell" size={15} /></span>
                    <div>
                      <div className="n-t">{n.title}</div>
                      <div className="n-d">Lúc {n.detail} · thông báo {p2(n.at.getHours())}:{p2(n.at.getMinutes())}</div>
                    </div>
                  </div>
                ))}
              </div>
              {pushMsg && <div className="notif-msg">{pushMsg}</div>}
              {perm !== 'granted' ? (
                <button className="notif-enable" onClick={enableNotify}>Bật thông báo màn hình khóa</button>
              ) : (
                <button className="notif-enable" onClick={sendTest}>Gửi thử thông báo lên màn hình khóa</button>
              )}
            </div>
          )}
        </div>
        <div className="user">
          <button className="user-btn" onClick={() => setOpen(!open)}>
            <span className="avatar">
              {user.avatar ? <img src={user.avatar} alt={user.name} /> : user.name.charAt(0).toUpperCase()}
            </span>
            <span className="uname">{user.name}</span>
            <Icon n="chevron" size={16} />
          </button>
          {open && (
            <div className="menu">
              <a href="#" onClick={(e) => { e.preventDefault(); setOpen(false); go('/settings'); }}><Icon n="settings" size={17} /> Cài đặt</a>
              <a href="#" onClick={(e) => { e.preventDefault(); logout(); }}><Icon n="logout" size={17} /> Đăng xuất</a>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
