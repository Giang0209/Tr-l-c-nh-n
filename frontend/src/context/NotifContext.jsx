import { createContext, useCallback, useContext, useState } from 'react';

const NotifContext = createContext(null);
export const useNotif = () => useContext(NotifContext);

export function NotifProvider({ children }) {
  const [items, setItems] = useState([]); // { id, title, detail, at, read }

  const add = useCallback((n) => {
    setItems((list) => [{ id: Date.now() + Math.random(), at: new Date(), read: false, ...n }, ...list].slice(0, 30));
  }, []);
  const markAllRead = useCallback(() => setItems((l) => l.map((i) => ({ ...i, read: true }))), []);
  const clear = useCallback(() => setItems([]), []);

  const unread = items.filter((i) => !i.read).length;
  return <NotifContext.Provider value={{ items, unread, add, markAllRead, clear }}>{children}</NotifContext.Provider>;
}
