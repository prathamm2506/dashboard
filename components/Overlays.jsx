export default function Overlays() {
  return (
    <>
      <div className="overlay" id="overlay"></div>
      <aside className="drawer" id="drawer" aria-hidden="true">
        <div className="dr-h"><h3 id="drTitle"></h3>
          <button type="button" className="btn icon" id="drClose" aria-label="Close"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div>
        <form className="dr-b" id="drBody" noValidate></form>
        <div className="dr-f"><button className="btn" type="button" id="drCancel">Cancel</button><button className="btn dark" type="button" id="drSave">Save</button></div>
      </aside>
      <div className="menu" id="menu" role="menu"></div>
      <div className="modal" id="modal" role="dialog" aria-modal="true"><h3 id="mdT"></h3><p id="mdP"></p><div className="acts"><button type="button" className="btn" id="mdCancel">Cancel</button><button type="button" className="btn danger" id="mdOk">Delete</button></div></div>
      <div className="toast" id="toast" aria-live="polite"></div>
    </>
  );
}
