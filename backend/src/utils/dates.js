// Cột DATE/TIME trả về dạng chuỗi để tránh lệch múi giờ
const TASK_COLUMNS = `id, title, note,
  to_char(task_date,'YYYY-MM-DD') AS date,
  to_char(task_time,'HH24:MI') AS time,
  remind_minutes, done`;

module.exports = { TASK_COLUMNS };
