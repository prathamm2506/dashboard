export default function OverviewView() {
  return (
    <section className="view active" id="v-overview">
      <div className="page-head">
        <h1>Overview</h1>
        <button type="button" className="select" id="ovRange" aria-haspopup="menu"><div className="ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg></div><span>This week</span></button>
        <button type="button" className="btn icon" aria-label="Filter" data-toast="Filters coming soon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round"><path d="M4 6h16M7 12h10M10 18h4" /></svg></button>
      </div>

      <div className="split">
        <div className="L">
          <div className="row-b Lpad srow">
            <div className="frame stats" id="ovStats"></div>
          </div>
          <div className="row-b Lpad soft" style={{ paddingTop: "46px", paddingBottom: "46px" }}>
            <div className="chart" id="ovChart">
              <div className="tooltip" id="ovTip"><div className="tt1" id="ovTipV"></div><div className="faces"><i className="f1"></i><i className="f2"></i><i className="f3"></i></div><div className="tt2" id="ovTipS"></div></div>
            </div>
            <div className="blabels" id="ovLabels"></div>
          </div>
          <div className="Lpad soft" style={{ paddingTop: "31px", paddingBottom: "30px" }}>
            <div className="tabs" id="ovTabs" style={{ marginBottom: "31px" }}>
              <button type="button" className="active" data-t="products">Top products</button>
              <button type="button" data-t="customers">Top customers</button>
            </div>
            <div id="ovList"></div>
            <div style={{ display: "flex", justifyContent: "center", marginTop: "4px" }}><button type="button" className="btn" style={{ width: "97px" }} data-go="analytics">View all</button></div>
          </div>
        </div>

        <div className="R">
          <div className="row-b" style={{ height: "153px" }}><div className="rp" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 8px", gap: "12px" }}>
            <div><div className="ptitle">Start a new sale</div><div className="psub">Create orders, products and leads</div></div>
            <button type="button" className="btn dark" style={{ width: "148px" }} data-open="order" data-mode="out">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round"><path d="M10 3l1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8z" /><path d="M18 3v4M16 5h4" /></svg>New order</button>
          </div></div>
          <div className="row-b"><div className="rp">
            <div className="frame alist" style={{ borderColor: "#e6e6e6" }}>
              <i className="tk tl"></i><i className="tk tr"></i><i className="tk bl"></i><i className="tk br"></i>
              <div className="arow"><div className="ib"><div><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4h2l2.4 11h11l2-8H6.2" /><circle cx="9" cy="20" r="1.4" /><circle cx="17" cy="20" r="1.4" /></svg></div></div>
                <div className="tx"><b>Sales order</b><span>Outgoing order to customer</span></div><button type="button" className="btn" data-open="order" data-mode="out">Create</button></div>
              <div className="arow"><div className="ib"><div><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12M7 10l5 5 5-5" /><path d="M4 17v3h16v-3" /></svg></div></div>
                <div className="tx"><b>Purchase order</b><span>Incoming stock from vendor</span></div><button type="button" className="btn" data-open="order" data-mode="in">Create</button></div>
              <div className="arow"><div className="ib"><div><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinejoin="round"><path d="M21 8l-9-5-9 5 9 5 9-5z" /><path d="M3 8v8l9 5 9-5V8M12 13v8" /></svg></div></div>
                <div className="tx"><b>Add product</b><span>New item in inventory</span></div><button type="button" className="btn" data-open="product">Add</button></div>
              <div className="arow"><div className="ib"><div><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinejoin="round"><path d="M3 4h18l-7 8.5V19l-4 2v-8.5z" /></svg></div></div>
                <div className="tx"><b>Capture lead</b><span>Add to sales pipeline</span></div><button type="button" className="btn" data-open="lead">Add lead</button></div>
              <div className="arow"><div className="ib"><div><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6z" /><path d="M19 8v6M16 11h6" /></svg></div></div>
                <div className="tx"><b>Vendor / Customer</b><span>Add a business contact</span></div><button type="button" className="btn" data-open="contact">Add</button></div>
            </div>
          </div></div>
          <div><div className="rp" style={{ padding: "41px 8px 40px" }}>
            <div className="prog"><div className="ph">Monthly target<em>₹34L<span>/₹50L</span></em></div><div className="pt"><i style={{ width: "68%" }}></i></div></div>
            <div className="prog"><div className="ph">Warehouse capacity<em>62<span>/100%</span></em></div><div className="pt"><i style={{ width: "62%" }}></i></div></div>
            <div className="prog" style={{ marginBottom: "28px" }}><div className="ph">Pipeline conversion<em>28<span>/40% goal</span></em></div><div className="pt"><i style={{ width: "70%" }}></i></div></div>
            <div className="notice">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l9 16H3z" /><path d="M12 10v4M12 17h.01" /></svg>
              <span id="ovLow"></span>
              <button type="button" className="btn" data-go="inventory">Review</button>
            </div>
          </div></div>
        </div>
      </div>
    </section>
  );
}
