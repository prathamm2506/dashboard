export default function LeadsView() {
  return (
    <section className="view" id="v-leads">
      <div className="page-head">
        <h1>Leads</h1>
        <button type="button" className="btn dark" data-open="lead"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"><path d="M12 4v16M4 12h16" /></svg>New lead</button>
      </div>
      <div className="row-b Lpad srow">
        <div className="frame stats c4" id="leadStats"></div>
      </div>
      <div className="board soft" id="board"></div>
    </section>
  );
}
