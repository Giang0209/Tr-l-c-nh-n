export default function DayPanel({ date, tasks, onToggle, onEdit, onAdd }) {
  const [y, m, d] = date.split('-');
  return (
    <aside className="card side">
      <h3>Ngày {+d}/{+m}/{y} <span className="count">{tasks.length ? `· ${tasks.length} lịch` : ''}</span></h3>
      <div className="task-scroll">
      {tasks.length === 0 && <div className="empty-msg">Chưa có lịch nào</div>}
      {tasks.map((t) => (
        <div key={t.id} className={`task ${t.done ? 'done' : ''}`}>
          <input type="checkbox" checked={t.done} onChange={() => onToggle(t)} />
          <div className="body" onClick={() => onEdit(t)}>
            <div className="t">{t.title}</div>
            <div className="meta">
              {t.time ? '🕒 ' + t.time : 'Cả ngày'}
              {t.remind_minutes != null && ' · 🔔'}
              {t.note && ' · ' + t.note}
            </div>
          </div>
        </div>
      ))}
      </div>
      <button className="btn ghost full" onClick={onAdd}>+ Thêm lịch</button>
    </aside>
  );
}

