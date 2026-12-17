const HttpError = require('./httpError');

const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '');

function validateRegister({ email, name, password }) {
  if (!email || !name || !password) throw new HttpError(400, 'Nhập đủ thông tin');
  if (password.length < 6) throw new HttpError(400, 'Mật khẩu tối thiểu 6 ký tự');
}

function validateTask({ title, date }) {
  if (!title || !title.trim()) throw new HttpError(400, 'Thiếu tiêu đề');
  if (!isDate(date)) throw new HttpError(400, 'Ngày không hợp lệ');
}

function validateRange({ from, to }) {
  if (!isDate(from) || !isDate(to)) throw new HttpError(400, 'Khoảng ngày không hợp lệ');
}

module.exports = { validateRegister, validateTask, validateRange };
