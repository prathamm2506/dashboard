export default function Sidebar() {
  return (
    <aside className="sidebar" id="sidenav">
      <button type="button" className="side-btn active" data-go="overview" data-tip="Overview">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18M13 8h4M13 12h4" /></svg></button>
      <button type="button" className="side-btn" data-go="orders" data-tip="Orders">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4h2l2.4 11h11l2-8H6.2" /><circle cx="9" cy="20" r="1.4" /><circle cx="17" cy="20" r="1.4" /></svg></button>
      <button type="button" className="side-btn" data-go="inventory" data-tip="Inventory">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinejoin="round"><path d="M21 8l-9-5-9 5 9 5 9-5z" /><path d="M3 8v8l9 5 9-5V8M12 13v8" /></svg></button>
      <button type="button" className="side-btn" data-go="leads" data-tip="Leads">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinejoin="round"><path d="M3 4h18l-7 8.5V19l-4 2v-8.5z" /></svg></button>
      <button type="button" className="side-btn" data-go="contacts" data-tip={"Vendors & Customers"}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6z" /><circle cx="17" cy="7" r="2.5" /><path d="M17.5 12.5c2.4.4 4 2.3 4 4.5" /></svg></button>
      <button type="button" className="side-btn" data-go="analytics" data-tip="Analysis">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg></button>
      <button type="button" className="side-btn" data-tip="Integrations" data-toast="Integrations coming soon">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round"><path d="M9 17H7a5 5 0 0 1 0-10h2M15 7h2a5 5 0 0 1 0 10h-2M8 12h8" /></svg></button>
      <div className="side-bottom">
        <button type="button" className="btn icon" style={{ height: "38px", width: "39px" }} data-open="order" data-mode="out" aria-label="Quick create">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinecap="round"><path d="M12 4v16M4 12h16" /></svg></button>
      </div>
    </aside>
  );
}
