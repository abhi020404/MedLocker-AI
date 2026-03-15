import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Upload, Camera, FileText, Trash2, ChevronRight, Search, Plus } from 'lucide-react';
import { t } from '../i18n';

export default function LabReportsScreen() {
  const navigate = useNavigate();
  const { labReports, deleteLabReport, addToast, language } = useApp();
  const [query, setQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = labReports.filter(r => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      r.reportType?.toLowerCase().includes(q) ||
      r.labName?.toLowerCase().includes(q) ||
      r.doctorName?.toLowerCase().includes(q) ||
      (r.tests || []).some(te => te.name?.toLowerCase().includes(q))
    );
  });

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteLabReport(deleteTarget.id);
    addToast('Lab report deleted', 'success');
    setDeleteTarget(null);
  };

  return (
    <div className="container fade-in" style={{ paddingTop: '20px' }}>

      {/* Header actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.3rem', fontWeight: 800 }}>
          🧪 {t(language, 'lab_title')}
        </h2>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => navigate('/scan')}
          style={{ borderRadius: 'var(--radius-full)', gap: '6px' }}
        >
          <Plus size={16} /> {t(language, 'lab_add')}
        </button>
      </div>

      {/* Upload Shortcuts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
        <div
          className="card card-hoverable"
          onClick={() => navigate('/scan')}
          style={{ cursor: 'pointer', textAlign: 'center', padding: '18px 12px', background: 'linear-gradient(135deg, #e0f7fa, #b2ebf2)' }}
        >
          <Camera size={28} color="#0097a7" style={{ marginBottom: 8 }} />
          <div style={{ fontWeight: 700, fontSize: '0.88rem', fontFamily: "'Outfit', sans-serif", color: '#00696e' }}>
            {t(language, 'lab_scan')}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#0097a7', marginTop: 4 }}>Camera / Upload</div>
        </div>
        <div
          className="card card-hoverable"
          onClick={() => navigate('/scan')}
          style={{ cursor: 'pointer', textAlign: 'center', padding: '18px 12px', background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)' }}
        >
          <Upload size={28} color="#388e3c" style={{ marginBottom: 8 }} />
          <div style={{ fontWeight: 700, fontSize: '0.88rem', fontFamily: "'Outfit', sans-serif", color: '#1b5e20' }}>
            {t(language, 'lab_upload')}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#388e3c', marginTop: 4 }}>PDF / Image</div>
        </div>
      </div>

      {/* Search */}
      <div className="search-bar" style={{ marginBottom: '16px' }}>
        <Search size={16} className="search-icon" />
        <input
          id="lab-search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={t(language, 'search_records')}
        />
      </div>

      {/* Stats Row */}
      {labReports.length > 0 && (
        <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
          {[
            { label: t(language, 'lab_reports_count'), value: labReports.length, bg: '#e0f7fa', color: '#0097a7' },
            { label: t(language, 'abnormal'), value: labReports.reduce((acc, r) => acc + (r.tests || []).filter(t => t.status !== 'normal').length, 0), bg: '#fff3e0', color: '#f57c00' },
            { label: t(language, 'status_normal'), value: labReports.reduce((acc, r) => acc + (r.tests || []).filter(t => t.status === 'normal').length, 0), bg: '#e8f5e9', color: '#388e3c' },
          ].map(s => (
            <div key={s.label} style={{ flex: 1, background: s.bg, borderRadius: 'var(--radius-md)', padding: '10px 8px', textAlign: 'center' }}>
              <div style={{ fontWeight: 800, fontSize: '1.2rem', color: s.color, fontFamily: "'Outfit', sans-serif" }}>{s.value}</div>
              <div style={{ fontSize: '0.68rem', color: s.color, marginTop: 2, fontWeight: 600 }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Reports List */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" style={{ fontSize: '3rem' }}>🧪</div>
          <div className="empty-title">{t(language, 'lab_no_reports')}</div>
          <div className="empty-desc">{t(language, 'lab_no_reports_desc')}</div>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => navigate('/scan')}
            style={{ marginTop: '16px' }}
          >
            <Plus size={16} /> {t(language, 'lab_add')}
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map(lr => {
            const abnormal = (lr.tests || []).filter(te => te.status !== 'normal');
            return (
              <div
                key={lr.id}
                className="lab-card"
                style={{ cursor: 'pointer', position: 'relative' }}
              >
                {/* Delete button */}
                <button
                  onClick={e => { e.stopPropagation(); setDeleteTarget(lr); }}
                  style={{ position: 'absolute', top: 10, right: 10, background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}
                >
                  <Trash2 size={14} />
                </button>

                <div onClick={() => navigate(`/lab/${lr.id}`)}>
                  {/* Top row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', paddingRight: 28 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1rem', fontFamily: "'Outfit', sans-serif", color: 'var(--text-primary)' }}>
                        {lr.reportType}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        {lr.labName} • {lr.date}
                      </div>
                      {lr.doctorName && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 1 }}>
                          Dr. {lr.doctorName}
                        </div>
                      )}
                    </div>
                    <span className={`badge ${abnormal.length > 0 ? 'badge-warning' : 'badge-success'}`}>
                      {abnormal.length > 0 ? `${abnormal.length} ${t(language, 'abnormal')}` : t(language, 'all_normal')}
                    </span>
                  </div>

                  {/* Test pills */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                    {(lr.tests || []).slice(0, 4).map(te => (
                      <span
                        key={te.name}
                        style={{
                          fontSize: '0.72rem',
                          padding: '3px 8px',
                          borderRadius: 'var(--radius-full)',
                          background: te.status === 'normal' ? 'var(--success-light)' : te.status === 'high' ? '#ffebee' : '#fff3e0',
                          color: te.status === 'normal' ? '#00802a' : te.status === 'high' ? '#c62828' : '#e65100',
                          fontWeight: 600,
                        }}
                      >
                        {te.name}: {te.result} {te.unit}
                        {te.status !== 'normal' && ' ⚠️'}
                      </span>
                    ))}
                    {(lr.tests || []).length > 4 && (
                      <span className="badge badge-muted">+{lr.tests.length - 4} {t(language, 'tests')}</span>
                    )}
                  </div>

                  {/* Confidence */}
                  {lr.confidence && (
                    <div style={{ marginTop: 8, fontSize: '0.72rem', color: 'var(--success)', fontWeight: 600 }}>
                      ✅ {lr.confidence}% OCR Confidence
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <div className="modal-backdrop center" onClick={() => setDeleteTarget(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🗑️</div>
              <h3 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '8px' }}>
                {t(language, 'delete_record')}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                {t(language, 'delete_confirm')}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)} style={{ flex: 1 }}>
                {t(language, 'cancel')}
              </button>
              <button className="btn btn-danger" onClick={handleDelete} style={{ flex: 1 }}>
                {t(language, 'delete')}
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ height: 20 }} />
    </div>
  );
}
