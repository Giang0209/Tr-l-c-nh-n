import { useCallback, useEffect, useState } from 'react';
import * as taskApi from '../api/task.api';
import Calendar from '../components/Calendar';
import DayPanel from '../components/DayPanel';
import TaskModal from '../components/TaskModal';
import { fmt, monthRange, monthStart } from '../utils/dates';

export default function HomePage() {
  const [view, setView] = useState(monthStart());
  const [selected, setSelected] = useState(fmt(new Date()));
  const [tasks, setTasks] = useState([]);
  const [modal, setModal] = useState(null); // { task?, date }

  const load = useCallback(async () => {
    const [from, to] = monthRange(view);
    setTasks(await taskApi.getTasks(from, to));
  }, [view]);
  useEffect(() => { load(); }, [load]);

  const openModal = (task, date) => {
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
    setModal({ task, date: date || selected });
  };

  const saveTask = async (body, id) => {
    if (id) await taskApi.updateTask(id, body); else await taskApi.createTask(body);
    setModal(null);
    setSelected(body.date);
    const [y, m] = body.date.split('-');
    const nv = new Date(+y, +m - 1, 1);
    if (nv.getTime() === view.getTime()) load(); else setView(nv);
  };
  const removeTask = async (id) => { await taskApi.deleteTask(id); setModal(null); load(); };
  const toggleDone = async (t) => { await taskApi.updateTask(t.id, { done: !t.done }); load(); };

  return (
    <>
      <main className="layout">
        <Calendar
          view={view} selected={selected} tasks={tasks}
          onPrev={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}
          onNext={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}
          onToday={() => { setView(monthStart()); setSelected(fmt(new Date())); }}
          onSelect={setSelected} onAdd={(d) => openModal(null, d)}
        />
        <DayPanel
          date={selected} tasks={tasks.filter((t) => t.date === selected)}
          onToggle={toggleDone} onEdit={(t) => openModal(t)} onAdd={() => openModal(null)}
        />
      </main>
      {modal && (
        <TaskModal task={modal.task} date={modal.date} onClose={() => setModal(null)} onSave={saveTask} onDelete={removeTask} />
      )}
    </>
  );
}
