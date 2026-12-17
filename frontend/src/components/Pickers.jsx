import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

const p2 = (n) => String(n).padStart(2, '0');
const fmt = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const show = (v) => (v ? v.split('-').reverse().join('/') : '');

function usePop() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);
  return [open, setOpen, ref];
}

function Trigger({ open, setOpen, text, placeholder, icon, disabled }) {
  return (
    <button type="button" className={`pick-btn ${open ? 'open' : ''}`} disabled={disabled} onClick={() => setOpen(!open)}>
      <span className={text ? '' : 'ph'}>{text || placeholder}</span>
      <span className="pick-ico"><Icon n={icon} size={17} /></span>
    </button>
  );
}

export function SelectBox({ value, onChange, options, placeholder = 'Chọn...' }) {
  const [open, setOpen, ref] = usePop();
  const cur = options.find((o) => String(o.value) === String(value));
  return (
    <div className="pick" ref={ref}>
      <Trigger open={open} setOpen={setOpen} text={cur?.label} placeholder={placeholder} icon="chevron" />
      {open && (
        <div className="pop list">
          {options.map((o) => (
            <button type="button" key={o.value} className={String(o.value) === String(value) ? 'sel' : ''}
              onClick={() => { onChange(o.value); setOpen(false); }}>{o.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}

export function DatePicker({ value, onChange, placeholder = 'Chọn ngày', clearable }) {
  const [open, setOpen, ref] = usePop();
  const [view, setView] = useState(new Date());
  useEffect(() => {
    if (open) { const d = value ? new Date(value + 'T00:00:00') : new Date(); setView(new Date(d.getFullYear(), d.getMonth(), 1)); }
  }, [open]); // eslint-disable-line

  const y = view.getFullYear(), m = view.getMonth();
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const today = fmt(new Date());
  const go = (dy, dm) => setView(new Date(y + dy, m + dm, 1));
  const pick = (v) => { onChange(v); setOpen(false); };

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(<span key={'e' + i} />);
  for (let d = 1; d <= days; d++) {
    const ds = `${y}-${p2(m + 1)}-${p2(d)}`;
    cells.push(
      <button type="button" key={ds} className={`${ds === value ? 'sel' : ''} ${ds === today ? 'today' : ''}`} onClick={() => pick(ds)}>{d}</button>
    );
  }

  return (
    <div className="pick" ref={ref}>
      <Trigger open={open} setOpen={setOpen} text={show(value)} placeholder={placeholder} icon="calendar" />
      {open && (
        <div className="pop cal">
          <div className="pop-head">
            <button type="button" onClick={() => go(-1, 0)}>«</button>
            <button type="button" onClick={() => go(0, -1)}>‹</button>
            <b>Tháng {m + 1}, {y}</b>
            <button type="button" onClick={() => go(0, 1)}>›</button>
            <button type="button" onClick={() => go(1, 0)}>»</button>
          </div>
          <div className="cal-grid wk">{['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((w) => <span key={w}>{w}</span>)}</div>
          <div className="cal-grid">{cells}</div>
          <div className="pop-foot">
            {clearable ? <button type="button" onClick={() => pick('')}>Xóa</button> : <span />}
            <button type="button" onClick={() => pick(today)}>Hôm nay</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function TimePicker({ value, onChange, placeholder = 'Chọn giờ' }) {
  const [open, setOpen, ref] = usePop();
  const [h, mi] = value ? value.split(':') : ['', ''];
  useEffect(() => {
    if (open) ref.current?.querySelectorAll('.col .sel').forEach((el) => el.scrollIntoView({ block: 'center' }));
  }, [open]); // eslint-disable-line

  const set = (nh, nm) => onChange(`${nh ?? (h || '09')}:${nm ?? (mi || '00')}`);
  const col = (n, cur, key) => Array.from({ length: n }, (_, i) => {
    const v = p2(i);
    return <button type="button" key={v} className={v === cur ? 'sel' : ''} onClick={() => (key === 'h' ? set(v, null) : set(null, v))}>{v}</button>;
  });

  return (
    <div className="pick" ref={ref}>
      <Trigger open={open} setOpen={setOpen} text={value} placeholder={placeholder} icon="clock" />
      {open && (
        <div className="pop time">
          <div className="cols">
            <div className="col">{col(24, h, 'h')}</div>
            <div className="col">{col(60, mi, 'm')}</div>
          </div>
          <div className="pop-foot">
            <button type="button" onClick={() => { onChange(''); setOpen(false); }}>Xóa</button>
            <button type="button" className="ok" onClick={() => setOpen(false)}>Xong</button>
          </div>
        </div>
      )}
    </div>
  );
}
