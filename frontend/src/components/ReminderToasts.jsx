import { useState } from 'react';
import useReminders from '../hooks/useReminders';
import { useNotif } from '../context/NotifContext';
import Toasts from './Toasts';

// Chạy nền ở mọi trang: khi đến giờ -> chuông đổ + toast + thông báo trình duyệt
export default function ReminderToasts() {
  const [items, setItems] = useState([]);
  const { add } = useNotif();

  useReminders(true, ({ title, detail }) => {
    add({ title, detail });
    const id = Date.now() + Math.random();
    setItems((t) => [...t, { id, msg: `🔔 ${title} · ${detail}` }]);
    setTimeout(() => setItems((t) => t.filter((x) => x.id !== id)), 10000);
    if ('Notification' in window && Notification.permission === 'granted') new Notification('Nhắc nhở: ' + title, { body: detail });
  });
  return <Toasts items={items} />;
}
