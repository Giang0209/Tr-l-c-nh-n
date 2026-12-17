require('dotenv').config();
const app = require('./app');
const { initDb } = require('./config/db');
const { checkAndSendDueReminders } = require('./modules/push/push.service');

const PORT = process.env.PORT || 3000;

initDb()
  .then(() => {
    app.listen(PORT, () => console.log(`API chạy tại http://localhost:${PORT}`));
    checkAndSendDueReminders();
    setInterval(checkAndSendDueReminders, 30000);
  })
  .catch((e) => { console.error('Lỗi kết nối DB:', e.message); process.exit(1); });
