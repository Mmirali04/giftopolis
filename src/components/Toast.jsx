export default function Toast({ toast, onHide }) {
  const act = () => { onHide(); toast.onAction?.(); };
  return (
    <div className={`toast${toast.open ? ' on' : ''}`} role="status">
      <span>{toast.text}</span>
      {toast.action && <button onClick={act}>{toast.action}</button>}
    </div>
  );
}
