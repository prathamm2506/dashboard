export default function Topbar() {
  return (
    <>
      <div className="logo-cell"><div className="logo"></div></div>

      <header className="topbar">
        <nav className="nav" id="topnav">
          <button type="button" data-go="overview" className="active">Overview</button>
          <button type="button" data-go="orders">Orders</button>
          <button type="button" data-go="inventory">Inventory</button>
          <button type="button" data-go="leads">Leads</button>
          <button type="button" data-go="contacts">Vendors &amp; Customers</button>
          <button type="button" data-go="analytics">Analysis</button>
        </nav>
        <label className="search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input placeholder="Search or ask AI..." />
          <span className="kbd">⌘ K</span>
        </label>
        <button type="button" className="btn" style={{ height: "39px", width: "88px" }} data-toast="Export started">Export</button>
        <button type="button" className="btn icon" style={{ height: "39px", width: "37px" }} aria-label="Notifications" data-toast="No new notifications">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
        </button>
        <button type="button" className="btn" style={{ height: "39px" }} data-signout>Sign out</button>
        <div className="avatar" style={{ marginLeft: "2px" }}></div>
      </header>
    </>
  );
}
