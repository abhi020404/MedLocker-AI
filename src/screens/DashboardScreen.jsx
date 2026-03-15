import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, CartesianGrid } from 'recharts';

const COLORS = ['#0097a7', '#26c6da', '#7c4dff', '#00c853', '#ff6d00', '#0288d1', '#d32f2f', '#ff7043'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border-light)', borderRadius: '10px', padding: '10px 14px', boxShadow: 'var(--shadow-md)' }}>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>{label}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ fontWeight: 700, color: entry.color || 'var(--primary)', fontSize: '0.9rem' }}>
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
};

export default function DashboardScreen() {
  const { prescriptions, labReports, language } = useApp();

  const stats = useMemo(() => {
    const allMeds = prescriptions.flatMap(p => p.medicines || []);
    const uniqueDocs = [...new Set(prescriptions.map(p => p.doctorName).filter(Boolean))];
    const avgMeds = prescriptions.length ? (allMeds.length / prescriptions.length).toFixed(1) : 0;
    return { totalMeds: allMeds.length, totalDocs: uniqueDocs.length, totalRx: prescriptions.length, avgMeds, totalLr: labReports.length };
  }, [prescriptions, labReports]);

  // Monthly prescriptions (last 6 months)
  const monthlyData = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthName = d.toLocaleString('default', { month: 'short' });
      const year = d.getFullYear();
      const monthStr = `${year}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const count = prescriptions.filter(p => p.date && p.date.startsWith(monthStr)).length;
      months.push({ name: monthName, Prescriptions: count });
    }
    return months;
  }, [prescriptions]);

  // Medicine frequency
  const medFreq = useMemo(() => {
    const freq = {};
    prescriptions.flatMap(p => p.medicines || []).forEach(m => {
      const name = m.name?.split(' ')[0] || m.name;
      freq[name] = (freq[name] || 0) + 1;
    });
    return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, count]) => ({ name, count }));
  }, [prescriptions]);

  // Symptom distribution
  const symptomData = useMemo(() => {
    const freq = {};
    prescriptions.flatMap(p => p.symptoms || []).forEach(s => {
      const k = s.charAt(0).toUpperCase() + s.slice(1);
      freq[k] = (freq[k] || 0) + 1;
    });
    return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, value]) => ({ name, value }));
  }, [prescriptions]);

  // Lab trends — abnormal counts per report type
  const labTrends = useMemo(() => {
    return labReports.map(lr => ({
      name: lr.reportType?.split(' ')[0] || 'Lab',
      date: lr.date,
      Abnormal: (lr.tests || []).filter(t => t.status !== 'normal').length,
      Total: (lr.tests || []).length,
    })).slice(0, 5);
  }, [labReports]);

  const STAT_ITEMS = [
    { label: t(language, 'total_prescriptions'), value: stats.totalRx, icon: '📋', color: 'var(--primary)', bg: 'var(--primary-bg)' },
    { label: t(language, 'total_medicines'), value: stats.totalMeds, icon: '💊', color: '#7c4dff', bg: '#ede7f6' },
    { label: t(language, 'doctors_visited'), value: stats.totalDocs, icon: '👨‍⚕️', color: '#0288d1', bg: '#e1f5fe' },
    { label: t(language, 'lab_reports_count'), value: stats.totalLr, icon: '🧪', color: '#388e3c', bg: '#e8f5e9' },
  ];

  return (
    <div className="container fade-in" style={{ paddingTop: '16px', paddingBottom: '24px' }}>
      <h2 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '4px' }}>{t(language, 'health_insights')}</h2>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>{t(language, 'health_analytics')}</p>

      {/* Stat Cards */}
      <div className="grid-2" style={{ marginBottom: '20px' }}>
        {STAT_ITEMS.map(item => (
          <div key={item.label} className="stat-card card-hoverable">
            <div style={{ fontSize: '1.6rem' }}>{item.icon}</div>
            <div className="stat-value" style={{ color: item.color }}>{item.value}</div>
            <div className="stat-label">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Monthly Prescriptions Chart */}
      <div className="card chart-card" style={{ marginBottom: '16px' }}>
        <div className="chart-title">{t(language, 'monthly_prescriptions')}</div>
        {prescriptions.length === 0 ? (
          <div className="empty-state" style={{ padding: '24px' }}>
            <div className="empty-desc">{t(language, 'scan_to_see')}</div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={monthlyData} margin={{ left: -20, bottom: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Prescriptions" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Medicine Frequency */}
      {medFreq.length > 0 && (
        <div className="card chart-card" style={{ marginBottom: '16px' }}>
          <div className="chart-title">{t(language, 'most_prescribed')}</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={medFreq} layout="vertical" margin={{ left: 0, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
              <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} allowDecimals={false} />
              <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#7c4dff" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Symptom Pie Chart */}
      {symptomData.length > 0 && (
        <div className="card chart-card" style={{ marginBottom: '16px' }}>
          <div className="chart-title">{t(language, 'symptom_frequency')}</div>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <ResponsiveContainer width="60%" height={180}>
              <PieChart>
                <Pie data={symptomData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" paddingAngle={3}>
                  {symptomData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {symptomData.map((d, i) => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', flex: 1 }}>{d.name}</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lab Report Trends */}
      {labTrends.length > 0 && (
        <div className="card chart-card" style={{ marginBottom: '16px' }}>
          <div className="chart-title">{t(language, 'lab_trends')}</div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={labTrends} margin={{ left: -20, bottom: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="Total" fill="#e1f5fe" stroke="#0288d1" strokeWidth={2} />
              <Area type="monotone" dataKey="Abnormal" fill="#ffebee" stroke="#d32f2f" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Health Score Card */}
      <div className="card card-primary" style={{ textAlign: 'center', padding: '24px', marginBottom: '16px' }}>
        <div style={{ fontSize: '3rem', fontWeight: 900, fontFamily: "'Outfit', sans-serif", marginBottom: '8px' }}>
          {Math.min(100, 60 + prescriptions.length * 5 + labReports.length * 3)}
        </div>
        <div style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '4px', fontFamily: "'Outfit', sans-serif" }}>{t(language, 'health_score')}</div>
        <div style={{ opacity: 0.8, fontSize: '0.82rem' }}>{t(language, 'health_score_tip')}</div>
        <div className="progress-bar" style={{ marginTop: '16px', background: 'rgba(255,255,255,0.2)' }}>
          <div className="progress-fill" style={{ width: `${Math.min(100, 60 + prescriptions.length * 5 + labReports.length * 3)}%`, background: 'white' }} />
        </div>
      </div>
    </div>
  );
}
