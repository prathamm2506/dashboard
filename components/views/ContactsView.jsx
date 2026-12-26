export default function ContactsView() {
  return (
    <section className="view" id="v-contacts">
      <div className="page-head">
        <h1>Vendors &amp; Customers</h1>
        <div className="seg" id="conSeg"><button type="button" className="active" data-m="customer">Customers</button><button type="button" data-m="vendor">Vendors</button></div>
        <button type="button" className="btn dark" data-open="contact"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"><path d="M12 4v16M4 12h16" /></svg><span id="conNewTxt">Add customer</span></button>
      </div>
      <div className="split">
        <div className="L">
          <div className="toolbar" style={{ paddingTop: "28px" }}>
            <div className="tabs" id="conFilter"><button type="button" className="active" data-f="All">All</button><button type="button" data-f="Active">Active</button><button type="button" data-f="Inactive">Inactive</button></div>
            <label className="search sp"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg><input id="conQ" placeholder="Search by name or city..." /></label>
          </div>
          <div className="tbl-wrap"><table style={{ minWidth: "700px" }}><thead><tr><th id="conH1">Customer</th><th>City</th><th className="num">Orders</th><th className="num">Total value</th><th className="num">Outstanding</th><th>Status</th></tr></thead><tbody id="conBody"></tbody></table></div>
          <div className="pager"><span id="conCount"></span><div className="pg"><button type="button" className="btn sm">Previous</button><button type="button" className="btn sm">Next</button></div></div>
        </div>
        <div className="R"><div className="rp" id="conDetail" style={{ minHeight: "calc(100vh - 181px)" }}></div></div>
      </div>
    </section>
  );
}
