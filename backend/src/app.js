const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json({ limit: '2mb' }));

app.use('/api/auth', require('./modules/auth/auth.routes'));
app.use('/api/tasks', require('./modules/tasks/task.routes'));
app.use('/api/push', require('./modules/push/push.routes'));
app.get('/api/health', (req, res) => {
  require('./modules/push/push.service').checkAndSendDueReminders();
  res.json({ ok: true });
});

// Phục vụ frontend đã build (frontend/dist) khi chạy production
const dist = path.join(__dirname, '../../frontend/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use((err, req, res, next) => {
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Lỗi máy chủ' });
});

module.exports = app;
