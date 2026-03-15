import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Share2, Trash2, TrendingUp, TrendingDown, Minus, AlertCircle } from 'lucide-react';

const STATUS_CONFIG = {
  normal: { icon: '✅', label: 'Normal', color: 'var(--success)', bg: 'var(--success-light)', textColor: '#00802a' },
  high: { icon: '⬆️', label: 'High', color: 'var(--danger)', bg: 'var(--danger-light)', textColor: 'var(--danger)' },
  low: { icon: '⬇️', label: 'Low', color: 'var(--warning)', bg: 'var(--warning-light)', textColor: '#bf360c' },
};

export default function LabReportDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { labReports, deleteLabReport, shareRecord } = useApp();
  const [showDelete, setShowDelete] = useState(false);
  const [sharing, setSharing] = useState(false);

  const report = labReports.find(r => r.id === id);

  if (!report) {
    return (
      <div className="container" style={{ paddingTop: '40px', textAlign: 'center' }}>
        <div className="empty-state">
          <div className="empty-icon"><AlertCircle size={36} /></div>
          <div className="empty-title">Report Not Found</div>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/records')} style={{ marginTop: '16px' }}>Back to Records</button>
        </div>
      </div>
    );
  }

  const abnormalTests = (report.tests || []).filter(t => t.status !== 'normal');
  const normalTests = (report.tests || []).filter(t => t.status === 'normal');

  const handleShare = async () => {
    setSharing(true);
    await shareRecord(report.id, 'labReport', '');
    setSharing(false);
  };

  const handleDelete = () => {
    deleteLabReport(report.id);
    navigate('/records');
  };

  return (
    <div className="fade-in">
      <div style={{ padding: '16px 16px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button className="icon-btn" onClick={() => navigate('/records')} id="back-btn">
          <ArrowLeft size={18} />
        </button>
        <h2 style={{ fontFamily: "'Outfit', sans-serif", flex: 1, fontSize: '1.1rem' }}>Lab Report</h2>
        <button id="share-lab-btn" className="icon-btn" onClick={handleShare} disabled={sharing}>
          <Share2 size={18} />
        </button>
        <button id="delete-lab-btn" className="icon-btn" onClick={() => setShowDelete(true)} style={{ color: 'var(--danger)' }}>
          <Trash2 size={18} />
        </button>
      </div>

      <div className="container" style={{ paddingTop: '16px', paddingBottom: '32px' }}>
        {/* Header */}
        <div className="card" style={{ background: 'linear-gradient(135deg, #0288d1, #26c6da)', color: 'white', marginBottom: '16px' }}>
          <div style={{ marginBottom: '10px' }}>
            <div style={{ opacity: 0.8, fontSize: '0.78rem' }}>📅 {report.date}</div>
            <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.2rem', fontWeight: 800 }}>{report.reportType}</h3>
            <div style={{ opacity: 0.85, fontSize: '0.85rem' }}>{report.labName}</div>
            {report.doctorName && <div style={{ opacity: 0.8, fontSize: '0.78rem' }}>Referred by: {report.doctorName}</div>}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 'var(--radius-md)', padding: '8px 14px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>{normalTests.length}</div>
              <div style={{ fontSize: '0.65rem', opacity: 0.8 }}>Normal</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 'var(--radius-md)', padding: '8px 14px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>{abnormalTests.length}</div>
              <div style={{ fontSize: '0.65rem', opacity: 0.8 }}>Abnormal</div>
            </div>
            {report.confidence && (
              <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 'var(--radius-md)', padding: '8px 14px', textAlign: 'center' }}>
                <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>{report.confidence}%</div>
                <div style={{ fontSize: '0.65rem', opacity: 0.8 }}>OCR</div>
              </div>
            )}
          </div>
        </div>

        {/* Abnormal Results Highlight */}
        {abnormalTests.length > 0 && (
          <div style={{ background: 'var(--warning-light)', border: '1.5px solid #ffcc80', borderRadius: 'var(--radius-lg)', padding: '14px 16px', marginBottom: '16px' }}>
            <h4 style={{ fontFamily: "'Outfit', sans-serif", color: '#bf360c', marginBottom: '10px', fontSize: '0.9rem' }}>⚠️ Attention Required</h4>
            {abnormalTests.map(t => (
              <div key={t.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,204,128,0.4)' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{t.name}</span>
                <span style={{ fontWeight: 700, color: t.status === 'high' ? 'var(--danger)' : 'var(--warning)', fontSize: '0.85rem' }}>
                  {t.result} {t.unit} {t.status === 'high' ? '⬆️' : '⬇️'}
                </span>
              </div>
            ))}
            <p style={{ fontSize: '0.78rem', color: '#8d6e63', marginTop: '8px' }}>
              Please consult your doctor about these results.
            </p>
          </div>
        )}

        {/* All Test Results */}
        <div className="card" style={{ marginBottom: '16px' }}>
          <h4 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '14px' }}>🧪 Test Results</h4>
          {(report.tests || []).map((test, i) => {
            const cfg = STATUS_CONFIG[test.status] || STATUS_CONFIG.normal;
            return (
              <div key={test.name || i} style={{ display: 'flex', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border-light)' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{test.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Normal: {test.normalRange} {test.unit}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: cfg.textColor }}>{test.result}</div>
                    <div style={{ fontSize: '0.72rem', color: cfg.textColor }}>{test.unit}</div>
                  </div>
                  <span style={{ background: cfg.bg, color: cfg.textColor, padding: '3px 8px', borderRadius: 'var(--radius-full)', fontSize: '0.72rem', fontWeight: 700 }}>
                    {cfg.icon} {cfg.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Share */}
        <div className="card" style={{ background: 'var(--surface-2)', marginBottom: '16px' }}>
          <h4 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '12px', fontSize: '0.9rem' }}>📤 Share Lab Report</h4>
          <button id="share-lab-detail-btn" className="btn btn-primary btn-full" onClick={handleShare} disabled={sharing}>
            <Share2 size={16} /> {sharing ? 'Sharing...' : 'Share Report'}
          </button>
        </div>
      </div>

      {showDelete && (
        <div className="modal-backdrop center" onClick={() => setShowDelete(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '10px', textAlign: 'center' }}>🗑️ Delete Lab Report?</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', marginBottom: '20px' }}>
              Permanently delete <strong>{report.reportType}</strong> from <strong>{report.date}</strong>?
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-ghost" onClick={() => setShowDelete(false)} style={{ flex: 1 }}>Cancel</button>
              <button id="confirm-delete-lab-btn" className="btn btn-danger" onClick={handleDelete} style={{ flex: 1 }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
