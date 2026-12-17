const bcrypt = require('bcryptjs');
const { pool } = require('../../config/db');
const HttpError = require('../../utils/httpError');
const { validateRegister } = require('../../utils/validators');
const { toUser } = require('../../utils/format');
const { signToken } = require('../../middleware/auth');

async function register(body) {
  validateRegister(body);
  const hash = await bcrypt.hash(body.password, 10);
  try {
    const { rows } = await pool.query(
      'INSERT INTO users(email,name,password_hash) VALUES($1,$2,$3) RETURNING *',
      [body.email.trim().toLowerCase(), body.name.trim(), hash]);
    return { token: signToken(rows[0]), user: toUser(rows[0]) };
  } catch (e) {
    if (e.code === '23505') throw new HttpError(400, 'Email đã được đăng ký');
    throw e;
  }
}

async function login({ email, password }) {
  const { rows } = await pool.query('SELECT * FROM users WHERE email=$1', [(email || '').trim().toLowerCase()]);
  const u = rows[0];
  if (!u || !(await bcrypt.compare(password || '', u.password_hash)))
    throw new HttpError(400, 'Sai email hoặc mật khẩu');
  return { token: signToken(u), user: toUser(u) };
}

async function getProfile(id) {
  const { rows } = await pool.query('SELECT * FROM users WHERE id=$1', [id]);
  if (!rows[0]) throw new HttpError(401, 'Chưa đăng nhập');
  return toUser(rows[0]);
}

async function updateProfile(id, { name, birthday, gender, phone }) {
  if (!name || !name.trim()) throw new HttpError(400, 'Họ tên không được để trống');
  if (birthday && !/^\d{4}-\d{2}-\d{2}$/.test(birthday)) throw new HttpError(400, 'Ngày sinh không hợp lệ');
  await pool.query(
    'UPDATE users SET name=$1, birthday=$2, gender=$3, phone=$4 WHERE id=$5',
    [name.trim(), birthday || null, gender || null, (phone || '').trim() || null, id]);
  return getProfile(id);
}

async function changePassword(id, { current, password }) {
  if (!password || password.length < 6) throw new HttpError(400, 'Mật khẩu mới tối thiểu 6 ký tự');
  const { rows } = await pool.query('SELECT password_hash FROM users WHERE id=$1', [id]);
  if (!rows[0] || !(await bcrypt.compare(current || '', rows[0].password_hash)))
    throw new HttpError(400, 'Mật khẩu hiện tại không đúng');
  await pool.query('UPDATE users SET password_hash=$1 WHERE id=$2', [await bcrypt.hash(password, 10), id]);
  return { ok: true };
}

module.exports = { register, login, getProfile, updateProfile, changePassword };
