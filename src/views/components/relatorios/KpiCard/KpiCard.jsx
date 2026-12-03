// caixinha com um numero do relatorio
function KpiCard({ label, valor }) {
  return (
    <div className="pc-kpi-card">
      <div className="pc-kpi-topo">
        <span className="pc-kpi-label">{label}</span>
      </div>
      <div className="pc-kpi-valor">{valor}</div>
    </div>
  )
}

export default KpiCard
