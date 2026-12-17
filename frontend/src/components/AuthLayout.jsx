import { useState } from 'react';
import Icon from './Icon';
import { DatePicker, SelectBox } from './Pickers';

export function AuthLayout({ subtitle, title, children, footer }) {
  return (
    <section id="auth">
      <div className="brand">
        <div className="brand-icon">🌿</div>
        <h1>My <span>assistant</span></h1>
        <p>{subtitle}</p>
      </div>
      <div className="card auth-card">
        <h2>{title} <span className="spark">✦</span></h2>
        {children}
        <div className="foot">{footer}</div>
      </div>
    </section>
  );
}

export function Field({ label, icon, type = 'text', as, options, children, ...rest }) {
  const [show, setShow] = useState(false);
  const isPass = type === 'password';
  const emit = (v) => rest.onChange({ target: { value: v } });

  if (as === 'select' || type === 'date') {
    return (
      <div className="lbl">
        {label}
        <div className="field">
          <span className="ico"><Icon n={icon} /></span>
          {as === 'select'
            ? <SelectBox value={rest.value} onChange={emit} options={options} placeholder="Chưa chọn" />
            : <DatePicker value={rest.value} onChange={emit} placeholder="Chọn ngày sinh..." clearable />}
        </div>
      </div>
    );
  }
  return (
    <label>
      {label}
      <div className="field">
        <span className="ico"><Icon n={icon} /></span>
        <input type={isPass && show ? 'text' : type} {...rest} />
        {isPass && (
          <button type="button" className="eye" onClick={() => setShow(!show)} tabIndex={-1}>
            <Icon n={show ? 'eyeOff' : 'eye'} />
          </button>
        )}
      </div>
    </label>
  );
}
