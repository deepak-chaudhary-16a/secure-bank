import api from '../api';
import { useFetch, dt } from '../utils';
import { Icon, Spinner, PageHead, Empty } from '../components/ui';

export default function Notifications() {
  const { data, loading, reload } = useFetch(() => api.get('/notifications'));
  if (loading) return <Spinner />;
  const icons = { success: 'check', warning: 'shield', alert: 'x', info: 'bell' };
  return (
    <>
      <PageHead title="Notifications" sub={`${data.unread} unread`}>
        <button className="btn ghost" onClick={async () => { await api.patch('/notifications/read-all'); reload(); }}>Mark all read</button>
        <button className="btn danger" onClick={async () => { await api.delete('/notifications'); reload(); }}><Icon name="trash" size={16} /> Clear</button></PageHead>
      {data.items.length ? data.items.map((n) => (
        <div key={n._id} className={`notif ${n.kind} ${n.read ? '' : 'unread'}`}><span className="ic"><Icon name={icons[n.kind]} size={18} /></span>
          <div className="grow"><b>{n.title}</b><p className="muted" style={{ fontSize: '.9rem' }}>{n.message}</p></div><small className="muted">{dt(n.createdAt)}</small></div>)) :
        <div className="card"><Empty icon="bell" title="All caught up">No notifications.</Empty></div>}
    </>
  );
}
