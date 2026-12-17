const webpush = require('web-push');
const { pool } = require('../../config/db');
const HttpError = require('../../utils/httpError');

const PUB = process.env.VAPID_PUBLIC_KEY || '';
const PRIV = process.env.VAPID_PRIVATE_KEY || '';
const SUBJ = process.env.VAPID_SUBJECT || 'mailto:admin@myassistant.app';
const enabled = !!(PUB && PRIV);

if (enabled) {
  webpush.setVapidDetails(SUBJ, PUB, PRIV);
}

function getPublicKey() {
  return { publicKey: PUB, enabled };
}

async function subscribe(userId, sub) {
  const endpoint = sub?.endpoint;
  const p256dh = sub?.keys?.p256dh;
  const auth = sub?.keys?.auth;
  if (!endpoint || !p256dh || !auth) throw new HttpError(400, 'Thông tin đăng ký thông báo không hợp lệ');
  await pool.query(
    `INSERT INTO push_subscriptions(user_id, endpoint, p256dh, auth)
     VALUES($1, $2, $3, $4)
     ON CONFLICT (endpoint) DO UPDATE SET user_id=$1, p256dh=$3, auth=$4`,
    [userId, endpoint, p256dh, auth]
  );
  return { ok: true };
}

async function unsubscribe(userId, endpoint) {
  if (!endpoint) return { ok: true };
  await pool.query('DELETE FROM push_subscriptions WHERE user_id=$1 AND endpoint=$2', [userId, endpoint]);
  return { ok: true };
}

async function pushToUser(userId, payload) {
  if (!enabled) return 0;
  const { rows } = await pool.query(
    'SELECT id, endpoint, p256dh, auth FROM push_subscriptions WHERE user_id=$1',
    [userId]
  );
  let sent = 0;
  const body = JSON.stringify(payload);
  for (const s of rows) {
    try {
      await webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        body
      );
      sent++;
    } catch (err) {
      if (err.statusCode === 404 || err.statusCode === 410) {
        await pool.query('DELETE FROM push_subscriptions WHERE id=$1', [s.id]).catch(() => {});
      } else {
        console.error('Push error:', err.statusCode || err.message);
      }
    }
  }
  return sent;
}

async function sendTest(userId) {
  if (!enabled) throw new HttpError(400, 'Server chưa cấu hình VAPID keys');
  const sent = await pushToUser(userId, {
    title: 'My assistant 🌿',
    body: 'Thông báo màn hình khóa đã hoạt động!',
    url: '/',
  });
  if (!sent) throw new HttpError(400, 'Thiết bị này chưa đăng ký nhận thông báo');
  return { ok: true, sent };
}

let running = false;
// Kiểm tra các lịch đến giờ nhắc (theo giờ Việt Nam) và đẩy Web Push
async function checkAndSendDueReminders() {
  if (!enabled || running) return;
  running = true;
  try {
    const { rows } = await pool.query(
      `SELECT id, user_id, title, note,
              to_char(task_date, 'DD/MM/YYYY') AS d,
              to_char(task_time, 'HH24:MI') AS t
       FROM tasks
       WHERE done = false
         AND COALESCE(reminded, false) = false
         AND task_time IS NOT NULL
         AND remind_minutes IS NOT NULL
         AND ((task_date + task_time) - make_interval(mins => remind_minutes))
             <= (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')
         AND ((task_date + task_time) - make_interval(mins => remind_minutes))
             >= (now() AT TIME ZONE 'Asia/Ho_Chi_Minh') - interval '2 hours'`
    );
    for (const task of rows) {
      await pool.query('UPDATE tasks SET reminded = true WHERE id = $1', [task.id]);
      const body = `Lúc ${task.t} ngày ${task.d}${task.note ? ' · ' + task.note : ''}`;
      await pushToUser(task.user_id, {
        title: `🔔 ${task.title}`,
        body,
        url: '/',
        tag: `task-${task.id}`,
      });
    }
  } catch (e) {
    console.error('Lỗi kiểm tra nhắc nhở:', e.message);
  } finally {
    running = false;
  }
}

module.exports = { getPublicKey, subscribe, unsubscribe, sendTest, checkAndSendDueReminders };
