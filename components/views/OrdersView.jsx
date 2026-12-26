export default function OrdersView() {
  return (
    <section className="view" id="v-orders">
      <div className="page-head">
        <h1>Orders</h1>
        <div className="seg" id="ordSeg"><button type="button" className="active" data-m="out">Sales (Out)</button><button type="button" data-m="in">Purchase (In)</button></div>
        <button type="button" className="select" id="ordRange" aria-haspopup="menu"><div className="ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg></div><span>This month</span></button>
        <button type="button" className="btn dark" data-open="order" data-mode="out" id="ordNew">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"><path d="M12 4v16M4 12h16" /></svg><span>New sales order</span></button>
      </div>
      <div className="row-b Lpad srow">
        <div className="frame stats c4" id="ordStats"></div>
      </div>
      <div className="toolbar">
        <div className="tabs" id="ordFilter"></div>
        <label className="search sp"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg><input id="ordQ" placeholder="Search orders..." /></label>
        <button type="button" className="btn icon" aria-label="Filter" data-toast="Filters coming soon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round"><path d="M4 6h16M7 12h10M10 18h4" /></svg></button>
      </div>
      <div className="tbl-wrap"><table><thead id="ordHead"></thead><tbody id="ordBody"></tbody></table></div>
      <div className="pager"><span id="ordCount"></span><div className="pg"><button type="button" className="btn sm">Previous</button><button type="button" className="btn sm">Next</button></div></div>
    </section>
  );
}
