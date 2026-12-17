import { useState } from 'react';
import { DatePicker, SelectBox, TimePicker } from './Pickers';

const REMINDS = [
  ['', 'Không nhắc'], ['0', 'Đúng giờ'], ['5', 'Trước 5 phút'], ['15', 'Trước 15 phút'],
  ['30', 'Trước 30 phút'], ['60', 'Trước 1 giờ'], ['1440', 'Trước 1 ngày'],
].map(([value, label]) => ({ value, label }));

export default function TaskModal({ task, date, onClose, onSave, onDelete }) {
  const [f, setF] = useState({
    title: task?.title || '',
    date: task?.date || date,
    time: task?.time || '',
    remind_minutes: task?.remind_minutes != null ? String(task.remind_minutes) : '',
    note: task?.note || '',
  });
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setV = (k) => (v) => setF({ ...f, [k]: v });

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!f.date) return setErr('Vui lòng chọn ngày');
    setSaving(true);
    try { await onSave(f, task?.id); } catch (x) { setErr(x.message); setSaving(false); }
  };

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="card modal" onSubmit={submit}>
        <h3>{task ? 'Sửa lịch' : 'Thêm lịch'}</h3>
        <label>Tiêu đề<input autoFocus required value={f.title} onChange={set('title')} placeholder="VD: Họp nhóm" /></label>
        <div className="row">
          <div className="lbl">Ngày<DatePicker value={f.date} onChange={setV('date')} /></div>
          <div className="lbl">Giờ<TimePicker value={f.time} onChange={setV('time')} placeholder="--:--" /></div>
        </div>
        <div className="lbl">Nhắc nhở<SelectBox value={f.remind_minutes} onChange={setV('remind_minutes')} options={REMINDS} /></div>
        <label>Ghi chú<textarea rows="3" value={f.note} onChange={set('note')} placeholder="Nội dung chi tiết..." /></label>
        <div className="err">{err}</div>
        <div className="actions">
          {task && (
            <button type="button" className="btn danger" onClick={() => window.confirm('Xóa lịch này?') && onDelete(task.id)}>Xóa</button>
          )}
          <span className="spacer" />
          <button type="button" className="btn ghost" onClick={onClose}>Hủy</button>
          <button className="btn primary" type="submit" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu'}</button>
        </div>
      </form>
    </div>
  );
}

