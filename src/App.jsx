import { useState } from 'react'

const SAMPLE = [
  { month: 'Jan', sales: 4000, expenses: 2400, profit: 1600 },
  { month: 'Feb', sales: 3000, expenses: 1398, profit: 1602 },
  { month: 'Mar', sales: 5000, expenses: 2800, profit: 2200 },
  { month: 'Apr', sales: 4500, expenses: 2200, profit: 2300 },
  { month: 'May', sales: 6000, expenses: 3200, profit: 2800 },
  { month: 'Jun', sales: 5500, expenses: 2900, profit: 2600 },
]

function StatCard({ title, value, color }) {
  return (
    <div style={{ background: color, borderRadius: '12px', padding: '20px', color: 'white', flex: 1 }}>
      <h3 style={{ margin: 0, fontSize: '14px', opacity: 0.8 }}>{title}</h3>
      <p style={{ margin: '8px 0 0', fontSize: '28px', fontWeight: 'bold' }}>
        {typeof value === 'number' ? '$' + value.toLocaleString() : value}
      </p>
    </div>
  )
}

function BarChart({ data, field, color }) {
  const max = Math.max(...data.map(d => d[field] || 0))
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '180px', padding: '16px 0' }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
          <span style={{ fontSize: '10px', color: '#666' }}>${(d[field] || 0).toLocaleString()}</span>
          <div style={{ width: '100%', height: `${((d[field] || 0) / max) * 130}px`, background: color, borderRadius: '4px 4px 0 0' }} />
          <span style={{ fontSize: '10px', color: '#666' }}>{d.month}</span>
        </div>
      ))}
    </div>
  )
}

function App() {
  const [data, setData] = useState(SAMPLE)
  const [forecast, setForecast] = useState([])
  const [summary, setSummary] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [apiStatus, setApiStatus] = useState('✅ Connected')
  const [filename, setFilename] = useState(null)

  const totalSales = data.reduce((s, d) => s + (d.sales || 0), 0)
  const totalExpenses = data.reduce((s, d) => s + (d.expenses || 0), 0)
  const totalProfit = data.reduce((s, d) => s + (d.profit || 0), 0)

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await fetch('http://127.0.0.1:8000/upload', { method: 'POST', body: formData })
      const result = await res.json()
      if (result.monthly?.length > 0) setData(result.monthly)
      if (result.forecast?.length > 0) setForecast(result.forecast)
      if (result.summary) setSummary(result.summary)
      setFilename(result.filename)
      setApiStatus('✅ Connected')
    } catch {
      setApiStatus('❌ Disconnected')
    }
    setUploading(false)
  }

  const allData = [...data, ...forecast]

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '24px', fontFamily: 'sans-serif' }}>
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '26px', color: '#1e293b' }}>📊 Sales Dashboard</h1>
            <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '14px' }}>API: {apiStatus} {filename && `• ${filename}`}</p>
          </div>
          <label style={{ background: '#6366f1', color: 'white', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' }}>
            {uploading ? 'Uploading...' : '📂 Upload CSV'}
            <input type="file" accept=".csv" onChange={handleUpload} style={{ display: 'none' }} />
          </label>
        </div>

        {/* Stat Cards */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
          <StatCard title="Total Sales" value={totalSales} color="linear-gradient(135deg, #6366f1, #8b5cf6)" />
          <StatCard title="Total Expenses" value={totalExpenses} color="linear-gradient(135deg, #f59e0b, #ef4444)" />
          <StatCard title="Total Profit" value={totalProfit} color="linear-gradient(135deg, #10b981, #059669)" />
          <StatCard title="Months of Data" value={data.length} color="linear-gradient(135deg, #0ea5e9, #6366f1)" />
        </div>

        {/* Charts Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <h2 style={{ margin: '0 0 4px', fontSize: '16px', color: '#1e293b' }}>📈 Monthly Sales</h2>
            <BarChart data={data} field="sales" color="linear-gradient(180deg, #6366f1, #8b5cf6)" />
          </div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <h2 style={{ margin: '0 0 4px', fontSize: '16px', color: '#1e293b' }}>💰 Profit vs Expenses</h2>
            <BarChart data={data} field="profit" color="linear-gradient(180deg, #10b981, #059669)" />
          </div>
        </div>

        {/* Forecast */}
        {forecast.length > 0 && (
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', marginBottom: '24px', border: '2px dashed #6366f1' }}>
            <h2 style={{ margin: '0 0 4px', fontSize: '16px', color: '#6366f1' }}>🔮 Sales Forecast (Next 3 Months)</h2>
            <BarChart data={allData} field="sales" color="linear-gradient(180deg, #f59e0b, #ef4444)" />
          </div>
        )}

        {/* Summary from API */}
        {summary && (
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', marginBottom: '24px' }}>
            <h2 style={{ margin: '0 0 16px', fontSize: '16px', color: '#1e293b' }}>🧠 Data Analysis</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              {Object.entries(summary).map(([col, stats]) => (
                <div key={col} style={{ background: '#f8fafc', borderRadius: '8px', padding: '12px' }}>
                  <p style={{ margin: '0 0 8px', fontWeight: '600', color: '#1e293b', textTransform: 'capitalize' }}>{col}</p>
                  {Object.entries(stats).map(([k, v]) => (
                    <p key={k} style={{ margin: '2px 0', fontSize: '13px', color: '#64748b' }}>
                      <span style={{ textTransform: 'capitalize' }}>{k}:</span> <strong>${v.toLocaleString()}</strong>
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Table */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <h2 style={{ margin: '0 0 16px', fontSize: '16px', color: '#1e293b' }}>📋 Monthly Breakdown</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f1f5f9' }}>
                {['Month', 'Sales', 'Expenses', 'Profit'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '8px', color: '#64748b', fontSize: '13px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((d, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 8px', fontWeight: '600', color: '#1e293b' }}>{d.month}</td>
                  <td style={{ padding: '10px 8px', color: '#6366f1' }}>${(d.sales || 0).toLocaleString()}</td>
                  <td style={{ padding: '10px 8px', color: '#ef4444' }}>${(d.expenses || 0).toLocaleString()}</td>
                  <td style={{ padding: '10px 8px', color: '#10b981' }}>${(d.profit || 0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  )
}

export default App