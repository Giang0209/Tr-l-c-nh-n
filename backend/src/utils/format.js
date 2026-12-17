const pad = (n) => String(n).padStart(2, '0');
// pg trả DATE thành Date theo giờ local -> format lại bằng getter local
const ymd = (d) => (d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : '');

const toUser = (u) => ({
  id: u.id, email: u.email, name: u.name,
  birthday: ymd(u.birthday), gender: u.gender || '', phone: u.phone || '',
  avatar: u.avatar || '',
});
const toMinutes = (v) => (v === '' || v == null ? null : Number(v));

module.exports = { toUser, toMinutes };
