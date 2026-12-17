const { pool } = require('../../config/db');
const HttpError = require('../../utils/httpError');
const { TASK_COLUMNS } = require('../../utils/dates');
const { toMinutes } = require('../../utils/format');
const { validateTask, validateRange } = require('../../utils/validators');

async function list(userId, query) {
  validateRange(query);
  const { rows } = await pool.query(
    `SELECT ${TASK_COLUMNS} FROM tasks WHERE user_id=$1 AND task_date BETWEEN $2 AND $3
     ORDER BY task_date, task_time NULLS FIRST, id`,
    [userId, query.from, query.to]);
  return rows;
}

async function create(userId, b) {
  validateTask(b);
  const { rows } = await pool.query(
    `INSERT INTO tasks(user_id,title,note,task_date,task_time,remind_minutes)
     VALUES($1,$2,$3,$4,$5,$6) RETURNING ${TASK_COLUMNS}`,
    [userId, b.title.trim(), b.note || '', b.date, b.time || null, toMinutes(b.remind_minutes)]);
  return rows[0];
}

async function update(userId, id, b) {
  const full = 'date' in b; // sửa đầy đủ (từ modal) hay chỉ đổi trạng thái done
  const { rows } = await pool.query(
    `UPDATE tasks SET
       title=COALESCE($3,title), note=COALESCE($4,note), task_date=COALESCE($5,task_date),
       task_time=CASE WHEN $9 THEN $6 ELSE task_time END,
       remind_minutes=CASE WHEN $9 THEN $7 ELSE remind_minutes END,
       reminded=CASE WHEN $9 THEN false ELSE reminded END,
       done=COALESCE($8,done)
     WHERE id=$1 AND user_id=$2 RETURNING ${TASK_COLUMNS}`,
    [id, userId, b.title ?? null, b.note ?? null, b.date ?? null, b.time || null,
     toMinutes(b.remind_minutes), b.done ?? null, full]);
  if (!rows[0]) throw new HttpError(404, 'Không tìm thấy');
  return rows[0];
}

async function remove(userId, id) {
  await pool.query('DELETE FROM tasks WHERE id=$1 AND user_id=$2', [id, userId]);
}

module.exports = { list, create, update, remove };
