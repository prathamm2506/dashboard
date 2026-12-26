export default function AnalyticsView() {
  return (
    <section className="view" id="v-analytics">
      <div className="page-head">
        <h1>Analysis</h1>
        <div className="seg" id="anSeg"><button type="button" data-p="7D">7D</button><button type="button" data-p="30D">30D</button><button type="button" className="active" data-p="12M">12M</button></div>
        <button type="button" className="btn" data-toast="Report downloaded"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12M7 10l5 5 5-5" /><path d="M4 17v3h16v-3" /></svg>Report</button>
        <button type="button" className="btn icon" aria-label="Filter" data-toast="Filters coming soon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round"><path d="M4 6h16M7 12h10M10 18h4" /></svg></button>
      </div>
      <div className="row-b Lpad srow">
        <div className="frame stats c4" id="anStats"></div>
      </div>
      <div className="split">
        <div className="L">
          <div className="row-b Lpad soft" style={{ paddingBottom: "36px" }}>
            <div className="card-h"><b>Revenue trend</b><div className="legend"><button type="button" className="lg" data-s="rev"><i style={{ background: "var(--blue)" }}></i>Revenue</button><button type="button" className="lg" data-s="tgt"><i style={{ background: "var(--lb)" }}></i>Target</button></div></div>
            <div id="lineChart" style={{ position: "relative", height: "260px" }}></div>
          </div>
          <div className="Lpad soft" style={{ paddingBottom: "40px" }}>
            <div className="card-h"><b>Orders in vs out</b><div className="legend"><button type="button" className="lg" data-s="out"><i style={{ background: "var(--blue)" }}></i>Sales (Out)</button><button type="button" className="lg" data-s="inn"><i style={{ background: "var(--lb)" }}></i>Purchase (In)</button></div></div>
            <div style={{ position: "relative" }} id="gwrap"><div className="gbars" id="gbars"></div><div className="ctip" id="gTip"></div></div>
            <div className="glabels" id="glabels"></div>
          </div>
        </div>
        <div className="R">
          <div className="row-b"><div className="rp" style={{ padding: "0 8px 30px" }}>
            <div className="card-h"><b>Lead funnel</b><span className="muted" style={{ fontSize: "13px" }} id="funPeriod">Last 12 months</span></div>
            <div className="funnel" id="funnel"></div>
            <div className="cinfo" id="funInfo"></div>
          </div></div>
          <div className="row-b"><div className="rp" style={{ padding: "0 0 26px" }}>
            <div className="card-h" style={{ paddingLeft: "8px", paddingRight: "8px" }}><b>Sales by category</b></div>
            <div id="anCats"></div>
            <div className="cinfo" id="catInfo" style={{ padding: "0 8px" }}></div>
          </div></div>
          <div><div className="rp" style={{ padding: "0 0 40px" }}>
            <div className="card-h" style={{ paddingLeft: "8px", paddingRight: "8px" }}><b>Top regions</b></div>
            <div id="anRegions"></div>
          </div></div>
        </div>
      </div>
    </section>
  );
}
