import { useEffect, useRef } from 'react';
import { getTasks } from '../api/task.api';
import { fmt } from '../utils/dates';

// Kiểm tra nhắc nhở mỗi 30 giây, gọi onRemind(message) khi đến giờ
export default function useReminders(enabled, onRemind) {
  const notified = useRef(new Set());
  const cb = useRef(onRemind);
  cb.current = onRemind;

  useEffect(() => {
    if (!enabled) return;
    const check = async () => {
      const now = new Date();
      let list;
      try { list = await getTasks(fmt(now), fmt(new Date(now.getTime() + 2 * 86400000))); } catch { return; }
      list.forEach((t) => {
        if (t.done || t.remind_minutes == null || !t.time) return;
        const at = new Date(`${t.date}T${t.time}`).getTime() - t.remind_minutes * 60000;
        const key = `${t.id}:${at}`;
        if (now.getTime() >= at && now.getTime() < at + 3600000 && !notified.current.has(key)) {
          notified.current.add(key);
          cb.current({ title: t.title, detail: `${t.time} ${t.date.split('-').reverse().join('/')}` });
        }
      });
    };
    check();
    const id = setInterval(check, 30000);
    return () => clearInterval(id);
  }, [enabled]);
}
