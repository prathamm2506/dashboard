export default function InventoryView() {
  return (
    <section className="view" id="v-inventory">
      <div className="page-head">
        <h1>Inventory</h1>
        <button type="button" className="btn" data-toast="Stock adjustment coming soon"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round"><path d="M3 7h10M17 7h4M3 17h4M11 17h10" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></svg>Adjust stock</button>
        <button type="button" className="btn dark" data-open="product"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"><path d="M12 4v16M4 12h16" /></svg>Add product</button>
      </div>
      <div className="split">
        <div className="L">
          <div className="row-b Lpad srow">
            <div className="frame stats" id="invStats"></div>
          </div>
          <div className="toolbar">
            <div className="tabs" id="invFilter"></div>
            <label className="search sp"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg><input id="invQ" placeholder="Search products or SKU..." /></label>
          </div>
          <div className="tbl-wrap"><table style={{ minWidth: "680px" }}><thead><tr><th>Product</th><th>Stock level</th><th className="num">Price</th><th>Vendor</th><th>Status</th><th></th></tr></thead><tbody id="invBody"></tbody></table></div>
          <div className="pager"><span id="invCount"></span><div className="pg"><button type="button" className="btn sm">Previous</button><button type="button" className="btn sm">Next</button></div></div>
        </div>
        <div className="R">
          <div className="row-b" style={{ height: "153px" }}><div className="rp" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 8px", gap: "12px" }}>
            <div><div className="ptitle">Reorder alerts</div><div className="psub">Items at or below reorder level</div></div>
            <button type="button" className="btn" id="bulkRe">Bulk reorder</button>
          </div></div>
          <div className="row-b"><div className="rp" style={{ padding: "8px 0" }} id="invAlerts"></div></div>
          <div><div className="rp" style={{ padding: "24px 0 40px" }}>
            <div style={{ padding: "6px 8px 14px", fontWeight: "500" }}>Stock value by category</div>
            <div id="invCats"></div>
          </div></div>
        </div>
      </div>
    </section>
  );
}
