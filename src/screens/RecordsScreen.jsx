import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Search, Pill, Trash2 } from 'lucide-react';
import { t } from '../i18n';

const FILTER_CHIPS = ['All', 'Fever', 'Allergy', 'BP', 'Stomach', 'Diabetes', 'Infection', 'Lab Reports'];

export default function RecordsScreen() {
  const navigate = useNavigate();
  const { prescriptions, labReports, deletePrescription, deleteLabReport, addToast, language } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [activeTab, setActiveTab] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const allRecords = [
    ...prescriptions.map(p => ({ ...p, recordType: 'prescription' })),
    ...labReports.map(l => ({ ...l, recordType: 'labReport' })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  const filtered = allRecords.filter(r => {
    const matchesTab =
      activeTab === 'all' ||
      (activeTab === 'prescriptions' && r.recordType === 'prescription') ||
      (activeTab === 'lab' && r.recordType === 'labReport');

    if (!matchesTab) return false;
    if (filter === 'Lab Reports') return r.recordType === 'labReport';
    if (filter !== 'All') {
      const tags = r.tags || [];
      const symptoms = r.symptoms || [];
      const diagnosis = r.diagnosis || '';
      if (!tags.some(t => t.toLowerCase().includes(filter.toLowerCase())) &&
          !symptoms.some(s => s.toLowerCase().includes(filter.toLowerCase())) &&
          !diagnosis.toLowerCase().includes(filter.toLowerCase())) return false;
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        r.doctorName?.toLowerCase().includes(q) ||
        r.diagnosis?.toLowerCase().includes(q) ||
        r.reportType?.toLowerCase().includes(q) ||
        (r.medicines || []).some(m => m.name?.toLowerCase().includes(q)) ||
        (r.tests || []).some(t => t.name?.toLowerCase().includes(q)) ||
        (r.tags || []).some(t => t.toLowerCase().includes(q)) ||
        (r.symptoms || []).some(s => s.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.recordType === 'prescription') deletePrescription(deleteTarget.id);
    else deleteLabReport(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="container fade-in" style={{ paddingTop: '20px' }}>
      {/* Tab Bar */}
      <div className="tab-bar" style={{ marginBottom: '12px' }}>
        <div className={`tab ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>{t(language, 'all')} ({allRecords.length})</div>
        <div className={`tab ${activeTab === 'prescriptions' ? 'active' : ''}`} onClick={() => setActiveTab('prescriptions')}>📋 {t(language, 'rx_label')} ({prescriptions.length})</div>
        <div className={`tab ${activeTab === 'lab' ? 'active' : ''}`} onClick={() => setActiveTab('lab')}>🧪 {t(language, 'lab_label')} ({labReports.length})</div>
      </div>

      {/* Search */}
      <div className="search-bar">
        <Search size={16} className="search-icon" />
        <input
          id="records-search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={t(language, 'search_records')} />
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '12px' }}>
        {FILTER_CHIPS.map(chip => (
          <button key={chip} className={`chip ${filter === chip ? 'active' : ''}`} onClick={() => setFilter(chip)} style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
            {chip}
          </button>
        ))}
      </div>

      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px', fontWeight: 500 }}>
        {filtered.length} record{filtered.length !== 1 ? 's' : ''} found
      </div>

      {/* Records */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <div className="empty-title">No records found</div>
          <div className="empty-desc">Try a different search or filter, or scan your first document!</div>
        </div>
      ) : (
        filtered.map(record => {
          if (record.recordType === 'prescription') {
            return (
              <div key={record.id} className="rx-card" onClick={() => navigate(`/records/${record.id}`)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div className="rx-date">📅 {record.date}</div>
                    <div className="rx-doctor">{record.doctorName}</div>
                    <div className="rx-hospital">{record.hospital}</div>
                    {record.diagnosis && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>🩺 {record.diagnosis}</div>}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                    <span className="badge badge-primary">
                      <Pill size={10} /> {record.medicines?.length || 0} meds
                    </span>
                    {record.confidence && <span style={{ fontSize: '0.68rem', color: 'var(--success)', fontWeight: 700 }}>✅ {record.confidence}%</span>}
                    <button
                      onClick={e => { e.stopPropagation(); setDeleteTarget(record); }}
                      style={{ color: 'var(--danger)', opacity: 0.7, padding: '4px' }}
                      id={`delete-rx-${record.id}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="rx-tags" style={{ marginTop: '10px' }}>
                  {(record.tags || []).map(tag => <span key={tag} className="rx-tag">{tag}</span>)}
                  {record.pages > 1 && <span className="badge badge-info" style={{ fontSize: '0.68rem' }}>📄 {record.pages}pp</span>}
                  {record.shared && <span className="badge badge-success" style={{ fontSize: '0.68rem' }}>✅ Shared</span>}
                </div>
              </div>
            );
          } else {
            // Lab Report card
            const abnormal = (record.tests || []).filter(t => t.status !== 'normal').length;
            return (
              <div key={record.id} className="lab-card" onClick={() => navigate(`/lab/${record.id}`)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span className="badge badge-info" style={{ fontSize: '0.68rem' }}>🧪 Lab</span>
                      <span className="rx-date">{record.date}</span>
                    </div>
                    <div className="rx-doctor">{record.reportType}</div>
                    <div className="rx-hospital">{record.labName}</div>
                    {record.doctorName && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Dr. {record.doctorName}</div>}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                    <span className={`badge ${abnormal > 0 ? 'badge-warning' : 'badge-success'}`}>
                      {abnormal > 0 ? `⚠️ ${abnormal} Abnormal` : '✅ Normal'}
                    </span>
                    <button
                      onClick={e => { e.stopPropagation(); setDeleteTarget(record); }}
                      style={{ color: 'var(--danger)', opacity: 0.7, padding: '4px' }}
                      id={`delete-lr-${record.id}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="rx-tags" style={{ marginTop: '8px' }}>
                  {(record.tests || []).slice(0, 3).map(t => (
                    <span key={t.name} style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: 'var(--radius-full)', background: t.status === 'normal' ? 'var(--success-light)' : 'var(--warning-light)', color: t.status === 'normal' ? '#00802a' : '#bf360c', fontWeight: 600 }}>
                      {t.name}
                    </span>
                  ))}
                </div>
              </div>
            );
          }
        })
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <div className="modal-backdrop center" onClick={() => setDeleteTarget(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🗑️</div>
              <h3 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '8px' }}>Delete Record?</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                This will permanently delete <strong>{deleteTarget.doctorName || deleteTarget.reportType}</strong>. This action cannot be undone.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)} style={{ flex: 1 }}>Cancel</button>
              <button id="confirm-delete-btn" className="btn btn-danger" onClick={handleDelete} style={{ flex: 1 }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
