import { fmt, pad, taskClass } from '../utils/dates';

const WEEK = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export default function Calendar({ view, selected, tasks, onPrev, onNext, onToday, onSelect, onAdd }) {
  const y = view.getFullYear(), m = view.getMonth();
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const today = fmt(new Date());

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(<div key={'e' + i} className="day empty" />);
  for (let d = 1; d <= days; d++) {
    const ds = `${y}-${pad(m + 1)}-${pad(d)}`;
    const list = tasks.filter((t) => t.date === ds);
    cells.push(
      <div
        key={ds}
        className={`day ${ds === selected ? 'sel' : ''} ${ds === today ? 'today' : ''}`}
        onClick={() => onSelect(ds)}
        onDoubleClick={() => onAdd(ds)}
      >
        <span className="n">{d}</span>
        {list.slice(0, 2).map((t) => (
          <span key={t.id} className={`chip ${taskClass(t)}`} title={t.title}>{t.time ? t.time + ' ' : ''}{t.title}</span>
        ))}
        {list.length > 2 && <div className="more">+{list.length - 2} việc nữa</div>}
        {list.length > 0 && (
          <div className="dots">{list.slice(0, 4).map((t) => <i key={t.id} className={taskClass(t)} />)}</div>
        )}
      </div>
    );
  }

  return (
    <div className="card cal-wrap">
      <div className="cal-head">
        <div className="cal-nav">
          <button className="btn icon" onClick={onPrev}>‹</button>
          <h2>Tháng {m + 1}, {y}</h2>
          <button className="btn icon" onClick={onNext}>›</button>
          <button className="btn ghost" onClick={onToday}>Hôm nay</button>
        </div>
        <button className="btn primary" onClick={() => onAdd()}>+ Thêm lịch</button>
      </div>
      <div className="grid head">
        {WEEK.map((w) => <div key={w} className={w === 'T7' ? 'sat' : w === 'CN' ? 'sun' : ''}>{w}</div>)}
      </div>
      <div className="grid days">{cells}</div>
    </div>
  );
}

