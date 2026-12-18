import { Activity, ArrowRight, BarChart3, Database, LineChart, RadioTower, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'

const metrics = [
  { name: 'Sessions', icon: Activity },
  { name: 'Engagement', icon: RadioTower },
  { name: 'Conversions', icon: TrendingUp },
]

export function AnalyticsPage() {
  return <div className="page-stack analytics-page">
    <div className="page-heading">
      <div>
        <div className="eyebrow"><span className="eyebrow-line" /> MEASURE WHAT MATTERS</div>
        <h1>Analytics<span className="heading-period">.</span></h1>
        <p className="page-subtitle">A trustworthy view of performance starts with connected sources.</p>
      </div>
      <span className="data-status"><i />WAITING FOR DATA</span>
    </div>

    <div className="analytics-alert">
      <Database size={17} />
      <div><strong>No data sources connected</strong><span>Metrics and reports will appear here after verified data is available. Nothing is estimated or fabricated.</span></div>
      <Link to="/settings">View connections <ArrowRight size={14} /></Link>
    </div>

    <section className="analytics-summary">
      {metrics.map(({ name, icon: Icon }) => <article className="analytics-stat" key={name}>
        <div className="analytics-stat-label"><span>{name}</span><Icon size={16} /></div>
        <strong>—</strong>
        <small>Connect a source to measure</small>
      </article>)}
    </section>

    <div className="analytics-charts">
      <section className="panel chart-panel">
        <div className="chart-panel-heading">
          <div><span className="eyebrow">PERFORMANCE</span><h2>Performance over time</h2><p>Traffic and engagement from your connected channels.</p></div>
          <span className="chart-range">DATE RANGE AVAILABLE WHEN DATA CONNECTS</span>
        </div>
        <div className="chart-empty">
          <span className="chart-empty-icon"><LineChart size={21} /></span>
          <strong>No performance data yet</strong>
          <span>Connect an analytics source to see a verified trend.</span>
          <Link to="/settings" className="text-link">Explore data connections <ArrowRight size={14} /></Link>
        </div>
        <div className="chart-axis"><span>DATE RANGE NOT SET</span><span>NO SOURCE DATA</span></div>
      </section>

      <section className="panel insights-panel">
        <div className="insights-heading">
          <span className="insights-spark"><BarChart3 size={16} /></span>
          <div><span className="insights-label">INSIGHTS</span><h2>Evidence first.</h2></div>
        </div>
        <div className="insights-placeholder"><Database size={17} /><p>Recommendations will be based on connected, verified marketing data. No insights are generated yet.</p></div>
        <div className="insights-foot"><i />SOURCE DATA REQUIRED</div>
      </section>
    </div>
    <p className="analytics-note">Measured results and future AI interpretation will be clearly distinguished.</p>
  </div>
}
