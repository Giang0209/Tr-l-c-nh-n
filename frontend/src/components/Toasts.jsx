export default function Toasts({ items }) {
  return (
    <div id="toasts">
      {items.map((t) => <div key={t.id} className="toast">{t.msg}</div>)}
    </div>
  );
}
