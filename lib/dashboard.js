/*
 * Dashboard behaviour (navigation, tables, forms, menus, charts).
 * Ported as-is from the original single-file dashboard.
 * initDashboard() wires everything to the server-rendered markup and
 * returns a cleanup function that removes every listener it added.
 */
import { loadOrSeedDashboard, writeDashboardRecord, deleteDashboardRecord } from './dashboardData';

export function initDashboard(client, ownerId) {
  const controller = new AbortController();
  const signal = controller.signal;

  /* =============== helpers =============== */
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var number=function(n){var value=Number(n);return new Intl.NumberFormat('en-IN',{maximumFractionDigits:2}).format(isFinite(value)?value:0)};
  var inputNumber=function(n){var value=Number(n);return isFinite(value)?value.toLocaleString('en-US',{useGrouping:false,maximumFractionDigits:2}):''};
  var round2=function(n){return Math.round((Number(n)+Number.EPSILON)*100)/100};
  var inr=function(n){return '₹'+number(n)};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var ini=function(s){return String(s).replace(/[^A-Za-z0-9 ]/g,' ').split(' ').filter(Boolean).slice(0,2).map(function(w){return w[0]}).join('').toUpperCase()||'—'};
  var sum=function(a,f){return a.reduce(function(t,x){return t+(f?f(x):x)},0)};
  function persist(table, record, id) {
    if (!client || !ownerId) return;
    if (!record.id) record.id = crypto.randomUUID();
    writeDashboardRecord(client, ownerId, table, record, id || record.id)
      .catch(function(error){console.error('Supabase write failed:', error);toast('Save failed: '+error.message)});
  }
  function removePersisted(table, id) {
    if (!client || !ownerId) return;
    deleteDashboardRecord(client, ownerId, table, id)
      .catch(function(error){console.error('Supabase delete failed:', error);toast('Delete failed: '+error.message)});
  }
  function compact(v){
    v=Number(v)||0;
    if(v>=1e7)return number(v/1e7)+'Cr';
    if(v>=1e5)return number(v/1e5)+'L';
    if(v>=1e3)return number(v/1e3)+'K';
    return number(v);
  }
  function fmtL(lakh){return compact(lakh*1e5)}
  var caret='<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  var dotsIc='<svg width="16" height="16" viewBox="0 0 24 24" fill="#141414"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>';
  var xIc='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#7a7a7a" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ticks='<i class="tk tl"></i><i class="tk tr"></i><i class="tk bl"></i><i class="tk br"></i>';
  var HEX={green:'#2aa45a',blue:'#2684ff',amber:'#d98a12',red:'#e0483e',gray:'#b5b5b5'};
  function stat(l,v,ch,sub,down){
    var badge=ch==null?'':'<span class="'+(down?'down':'up')+'">'+(down?'↘ ':'↗ ')+ch+'</span>';
    return '<div class="stat"><div class="lbl">'+l+'</div><div class="val"><b>'+v+'</b>'+badge+'</div><div class="sub">'+sub+'</div></div>';
  }
  function money(v){return '<small>₹</small>'+compact(v)}

  /* dates — dashboard "today" */
  var TODAY=new Date();
  var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function pad(n){return String(n).padStart(2,'0')}
  function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
  function parse(s){var p=String(s).split('-');return new Date(+p[0],(+p[1]||1)-1,+p[2]||1)}
  function addDays(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
  function fmtD(s){if(!s)return '—';var d=parse(s);return pad(d.getDate())+' '+MON[d.getMonth()]+' '+d.getFullYear()}
  var RANGES=['Today','This week','This month','This quarter','This year'];
  function rangeStart(r){var t=TODAY,y=t.getFullYear(),m=t.getMonth();
    if(r==='Today')return new Date(y,m,t.getDate());
    if(r==='This week')return new Date(y,m,t.getDate()-((t.getDay()+6)%7));
    if(r==='This month')return new Date(y,m,1);
    if(r==='This quarter')return new Date(y,m-m%3,1);
    return new Date(y,0,1);}
  function rangeEnd(r){var s=rangeStart(r),y=s.getFullYear(),m=s.getMonth();
    if(r==='Today')return addDays(s,1);
    if(r==='This week')return addDays(s,7);
    if(r==='This month')return new Date(y,m+1,1);
    if(r==='This quarter')return new Date(y,m+3,1);
    return new Date(y+1,0,1);}
  function inRange(s,r){var d=parse(s);return d>=rangeStart(r)&&d<rangeEnd(r)}

  /* =============== toast / menu / confirm =============== */
  var tt;
  function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('show')},2400)}

  var menu=$('#menu'),menuAnchor=null;
  function closeMenu(){menu.classList.remove('open');menuAnchor=null}
  function showMenu(anchor,items){
    if(menuAnchor===anchor){closeMenu();return}
    menu.innerHTML='';
    items.forEach(function(it){
      if(!it)return;
      if(it==='sep'){var s=document.createElement('div');s.className='sep';menu.appendChild(s);return}
      if(it.head){var h=document.createElement('div');h.className='mh';h.textContent=it.head;menu.appendChild(h);return}
      var b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');
      b.className=(it.on?'on ':'')+(it.danger?'danger':'');
      b.innerHTML=(it.dot?'<i class="md" style="background:'+it.dot+'"></i>':'')+'<span>'+esc(it.label)+'</span>';
      b.addEventListener('click',function(e){e.stopPropagation();closeMenu();if(it.fn)it.fn()},{signal:signal});
      menu.appendChild(b);
    });
    menu.classList.add('open');menuAnchor=anchor;
    var r=anchor.getBoundingClientRect(),mw=menu.offsetWidth,mh=menu.offsetHeight;
    var left=r.left;if(left+mw>window.innerWidth-8)left=r.right-mw;left=Math.max(8,left);
    var top=r.bottom+6;if(top+mh>window.innerHeight-8)top=Math.max(8,r.top-mh-6);
    menu.style.left=left+'px';menu.style.top=top+'px';
    var f=menu.querySelector('button');if(f)f.focus({preventScroll:true});
  }
  document.addEventListener('mousedown',function(e){
    if(!menuAnchor)return;
    if(menu.contains(e.target)||menuAnchor.contains(e.target))return;
    closeMenu();
  },{signal:signal});
  $('#main').addEventListener('scroll',closeMenu,{signal:signal});
  window.addEventListener('resize',closeMenu,{signal:signal});

  var modalFn=null;
  function confirmBox(title,text,okLabel,fn){
    closeMenu();
    $('#mdT').textContent=title;$('#mdP').textContent=text;$('#mdOk').textContent=okLabel||'Delete';
    modalFn=fn;$('#modal').classList.add('open');$('#overlay').classList.add('open');
  }
  function closeModal(){
    $('#modal').classList.remove('open');modalFn=null;
    if(!$('#drawer').classList.contains('open'))$('#overlay').classList.remove('open');
  }
  $('#mdOk').addEventListener('click',function(){var f=modalFn;closeModal();if(f)f()},{signal:signal});
  $('#mdCancel').addEventListener('click',closeModal,{signal:signal});

  /* =============== data =============== */
  var customers=[
    {n:'Arora Retail',c:'Mumbai',o:48,v:1245000,d:86000,s:'Active',p:'Rohit Arora',e:'rohit@aroraretail.in',ph:'+91 98200 11223',g:'27AAECA1234F1Z5',t:'Net 30',st:'Maharashtra'},
    {n:'Mehta Traders',c:'Pune',o:36,v:932000,d:0,s:'Active',p:'Kavita Mehta',e:'kavita@mehtatraders.in',ph:'+91 98220 44551',g:'27AAFCM5521K1Z2',t:'Net 15',st:'Maharashtra'},
    {n:'Nexa Foods',c:'Bengaluru',o:29,v:784500,d:124000,s:'Active',p:'Arjun Rao',e:'arjun@nexafoods.com',ph:'+91 99860 77120',g:'29AAGCN8812L1Z9',t:'Net 45',st:'Karnataka'},
    {n:'Patel Distributors',c:'Ahmedabad',o:22,v:615000,d:42000,s:'Active',p:'Nirav Patel',e:'nirav@pateldist.in',ph:'+91 98250 33410',g:'24AAHFP4410M1Z1',t:'Net 30',st:'Gujarat'},
    {n:'Shree Ganesh Stores',c:'Thane',o:17,v:388000,d:0,s:'Active',p:'Sanjay Kulkarni',e:'sanjay@shreeganesh.in',ph:'+91 98190 55002',g:'27AAKFS7781N1Z4',t:'Advance',st:'Maharashtra'},
    {n:'Bluewave Pvt Ltd',c:'Hyderabad',o:12,v:342000,d:58000,s:'Active',p:'Meera Iyer',e:'meera@bluewave.co.in',ph:'+91 90000 21876',g:'36AABCB9934P1Z6',t:'Net 30',st:'Telangana'},
    {n:'Kumar & Sons',c:'Delhi',o:9,v:198500,d:0,s:'Inactive',p:'Vikram Kumar',e:'vikram@kumarsons.in',ph:'+91 98110 66789',g:'07AAJFK2231Q1Z3',t:'Net 15',st:'Delhi'},
    {n:'Orbit Electronics',c:'Chennai',o:6,v:156000,d:12000,s:'Inactive',p:'Lakshmi Narayan',e:'lakshmi@orbitelec.in',ph:'+91 94440 31290',g:'33AACCO6612R1Z8',t:'Net 30',st:'Tamil Nadu'}
  ];
  var vendors=[
    {n:'Sunrise Packaging',c:'Bhiwandi',o:31,v:684000,d:45000,s:'Active',p:'Amol Desai',e:'amol@sunrisepack.in',ph:'+91 98670 11098',g:'27AAECS3321A1Z7',t:'Net 30',st:'Maharashtra'},
    {n:'Prime Metals',c:'Nashik',o:24,v:1120000,d:210000,s:'Active',p:'Harish Jain',e:'harish@primemetals.in',ph:'+91 98230 88123',g:'27AAFCP7765B1Z2',t:'Net 60',st:'Maharashtra'},
    {n:'Delta Components',c:'Pune',o:19,v:756000,d:0,s:'Active',p:'Sneha Joshi',e:'sneha@deltacomp.in',ph:'+91 98500 44987',g:'27AAGCD1198C1Z5',t:'Net 30',st:'Maharashtra'},
    {n:'GreenLeaf Supplies',c:'Surat',o:14,v:298000,d:18000,s:'Active',p:'Bhavesh Shah',e:'bhavesh@greenleaf.in',ph:'+91 98790 22314',g:'24AAHFG5543D1Z9',t:'Net 15',st:'Gujarat'},
    {n:'Apex Logistics',c:'Navi Mumbai',o:11,v:212000,d:0,s:'Active',p:'Farhan Shaikh',e:'farhan@apexlog.in',ph:'+91 98330 77651',g:'27AAJCA8890E1Z1',t:'Net 30',st:'Maharashtra'},
    {n:'Vertex Plastics',c:'Vapi',o:5,v:96000,d:0,s:'Inactive',p:'Dinesh Patil',e:'dinesh@vertexplast.in',ph:'+91 97250 66340',g:'24AAKCV2219F1Z6',t:'Advance',st:'Gujarat'}
  ];
  var CATS=['Kitchenware','Electronics','Packaging','Eco Goods','Plastics'];
  var products=[
    ['Steel Water Bottle 1L','SKU-1042','Kitchenware',420,600,100,449,'Prime Metals'],
    ['Insulated Lunch Box','SKU-1077','Kitchenware',64,400,80,799,'Prime Metals'],
    ['Kraft Gift Box (M)','SKU-2103','Packaging',1850,3000,500,38,'Sunrise Packaging'],
    ['Corrugated Carton 18"','SKU-2110','Packaging',220,2500,400,52,'Sunrise Packaging'],
    ['LED Desk Lamp','SKU-3021','Electronics',0,250,40,1299,'Delta Components'],
    ['USB-C Charger 25W','SKU-3045','Electronics',310,500,60,899,'Delta Components'],
    ['Bamboo Cutlery Set','SKU-4012','Eco Goods',45,300,50,249,'GreenLeaf Supplies'],
    ['Jute Tote Bag','SKU-4019','Eco Goods',690,900,120,179,'GreenLeaf Supplies'],
    ['Storage Container Set','SKU-5003','Plastics',0,350,60,599,'Vertex Plastics'],
    ['Wireless Mouse','SKU-3088','Electronics',28,300,50,549,'Delta Components'],
    ['Copper Tumbler Set','SKU-1090','Kitchenware',150,300,40,1149,'Prime Metals'],
    ['Bubble Wrap Roll','SKU-2125','Packaging',70,600,100,310,'Sunrise Packaging']
  ].map(function(a){return {n:a[0],k:a[1],c:a[2],st:a[3],mx:a[4],r:a[5],p:a[6],cost:Math.round(a[6]*0.62),v:a[7],unit:'Piece',gst:'18%',hsn:'',desc:''}});
  function prodBy(n){for(var i=0;i<products.length;i++)if(products[i].n===n)return products[i];return null}

  function mkOrders(rows){return rows.map(function(a){return {id:a[0],p:a[1],date:a[2],del:iso(addDays(parse(a[2]),7)),i:a[3],a:a[4],pay:a[5],s:a[6],notes:''}})}
  var orders={
    out:mkOrders([
      ['SO-24318','Arora Retail','2026-12-15',12,186400,'Paid','Delivered'],
      ['SO-24317','Nexa Foods','2026-12-15',8,94200,'Unpaid','Processing'],
      ['SO-24316','Mehta Traders','2026-12-14',21,248900,'Paid','Shipped'],
      ['SO-24315','Patel Distributors','2026-12-14',5,42000,'Partial','Shipped'],
      ['SO-24314','Bluewave Pvt Ltd','2026-12-13',9,58000,'Unpaid','Pending'],
      ['SO-24313','Shree Ganesh Stores','2026-12-12',14,76300,'Paid','Delivered'],
      ['SO-24312','Arora Retail','2026-12-11',6,33800,'Paid','Delivered'],
      ['SO-24311','Orbit Electronics','2026-12-10',3,12000,'Refunded','Cancelled'],
      ['SO-24310','Kumar & Sons','2026-12-09',4,21500,'Paid','Delivered'],
      ['SO-24305','Nexa Foods','2026-12-02',16,128000,'Paid','Delivered'],
      ['SO-24298','Arora Retail','2026-11-24',22,214500,'Paid','Delivered'],
      ['SO-24281','Mehta Traders','2026-11-12',18,167200,'Paid','Delivered'],
      ['SO-24260','Patel Distributors','2026-10-21',10,88400,'Paid','Delivered'],
      ['SO-24233','Bluewave Pvt Ltd','2026-10-05',7,61900,'Partial','Delivered'],
      ['SO-24120','Shree Ganesh Stores','2026-08-18',11,54300,'Paid','Delivered'],
      ['SO-23988','Arora Retail','2026-05-07',25,231000,'Paid','Delivered']
    ]),
    in:mkOrders([
      ['PO-8821','Prime Metals','2026-12-15',400,210000,'Unpaid','Ordered'],
      ['PO-8820','Sunrise Packaging','2026-12-14',2500,95000,'Partial','In transit'],
      ['PO-8819','Delta Components','2026-12-12',250,182500,'Paid','Received'],
      ['PO-8818','GreenLeaf Supplies','2026-12-11',600,64000,'Paid','Received'],
      ['PO-8817','Apex Logistics','2026-12-09',1,18000,'Unpaid','Draft'],
      ['PO-8816','Vertex Plastics','2026-12-08',300,96000,'Paid','Received'],
      ['PO-8809','Prime Metals','2026-11-28',350,184000,'Paid','Received'],
      ['PO-8795','Sunrise Packaging','2026-11-06',3000,112000,'Paid','Received'],
      ['PO-8770','Delta Components','2026-10-14',200,146000,'Paid','Received'],
      ['PO-8702','GreenLeaf Supplies','2026-07-22',500,52000,'Paid','Received']
    ])
  };
  var ORD_ST={out:['Pending','Processing','Shipped','Delivered','Cancelled'],in:['Draft','Ordered','In transit','Received','Cancelled']};
  var PAY=['Unpaid','Partial','Paid','Refunded'];
  var stColor={Delivered:'green',Received:'green',Shipped:'blue','In transit':'blue',Processing:'amber',Ordered:'amber',Pending:'gray',Draft:'gray',Cancelled:'red',
    Paid:'green',Unpaid:'red',Partial:'amber',Refunded:'gray',Active:'green',Inactive:'gray'};
  function ensureLines(o,mode){if(!o.lines)o.lines=[{p:products[0].n,q:Math.max(1,o.i),r:mode==='in'?products[0].cost:products[0].p}]}
  function affectsStock(order,mode){return mode==='in'?order.s==='Received':true}
  function moveStock(order,mode,direction,touched){
    (order.lines||[]).forEach(function(line){
      var product=prodBy(line.p);if(!product)return;
      var multiplier=mode==='in'?1:-1;
      product.st=round2((Number(product.st)||0)+multiplier*direction*(Number(line.q)||0));
      if(touched&&touched.indexOf(product)<0)touched.push(product);
    });
  }
  function syncOrderStock(previous,current,mode){
    var touched=[];
    if(previous&&previous.stockApplied)moveStock(previous,mode,-1,touched);
    var shouldApply=affectsStock(current,mode);
    if(shouldApply)moveStock(current,mode,1,touched);
    current.stockApplied=shouldApply;
    touched.forEach(function(product){persist('products',product,product.id)});
    renderInv();
  }
  /* make seed orders internally consistent: line items x rate (+18% GST) = amount */
  ['out','in'].forEach(function(mode){orders[mode].forEach(function(o){
    var p=null;
    if(mode==='in'){for(var i=0;i<products.length;i++)if(products[i].v===o.p){p=products[i];break}}
    else{var h=0;for(var j=0;j<o.id.length;j++)h+=o.id.charCodeAt(j);p=products[h%products.length]}
    p=p||products[0];
    var rate=mode==='in'?p.cost:p.p,q=Math.max(1,Math.round(o.a/1.18/rate));
    o.lines=[{p:p.n,q:q,r:rate}];o.i=q;o.a=Math.round(q*rate*1.18);
  })});
  var stages=[{k:'New',c:'#b5b5b5'},{k:'Contacted',c:'#b8d5ee'},{k:'Proposal',c:'#7fb3ec'},{k:'Negotiation',c:'#d98a12'},{k:'Acquired',c:'#2aa45a'},{k:'Lost',c:'#e0483e'}];
  var SK=stages.map(function(s){return s.k});
  var leads=[
    ['Hotel Sahyadri','Ajay Pawar',320000,'New','Hospitality','2d','Website'],
    ['FreshMart Chain','Neha Kapoor',850000,'New','Retail','1d','Referral'],
    ['Infinity Interiors','Rahul Menon',140000,'Contacted','B2B','4d','LinkedIn'],
    ['Cafe Brewster','Sara D\'Souza',95000,'Contacted','F&B','3d','Cold call'],
    ['GreenNest Homes','Vivek Shetty',460000,'Contacted','Real estate','6d','Trade show'],
    ['Urban Kart','Pooja Nair',1200000,'Proposal','E-commerce','5d','Referral'],
    ['Sunshine School','Fr. Thomas',210000,'Proposal','Education','8d','Website'],
    ['Metro Pharma','Dr. Anil Gupta',580000,'Negotiation','Healthcare','10d','Trade show'],
    ['Mehta Traders','Kavita Mehta',390000,'Acquired','Repeat','12d','Referral'],
    ['Nexa Foods','Arjun Rao',720000,'Acquired','Retail','15d','LinkedIn'],
    ['Pixel Studio','Karan Bhatia',60000,'Lost','B2B','20d','Cold call']
  ].map(function(a){return {n:a[0],p:a[1],v:a[2],s:a[3],tg:a[4],d:a[5],src:a[6],own:'Pratham Matkar',ph:'',em:'',close:'2027-01-15',notes:''}});
  var history=[
    ['Order delivered','SO-24318 · 12 items','Today'],
    ['Payment received','₹86,000 via NEFT','2d ago'],
    ['Order shipped','SO-24302 · 7 items','5d ago'],
    ['Proposal accepted','Q1 bulk supply contract','2w ago'],
    ['Contact created','Added by Pratham M.','3mo ago']
  ];

  /* =============== navigation =============== */
  function go(v){
    closeMenu();
    $$('.view').forEach(function(s){s.classList.toggle('active',s.id==='v-'+v)});
    $$('#topnav button').forEach(function(b){b.classList.toggle('active',b.dataset.go===v)});
    $$('#sidenav .side-btn').forEach(function(b){b.classList.toggle('active',b.dataset.go===v)});
    $('#main').scrollTop=0;
    if(v==='analytics')renderLine();
    if(v==='overview')setTip(ovSel);
  }
  document.addEventListener('click',function(e){
    var g=e.target.closest('[data-go]');if(g){go(g.dataset.go);return}
    var o=e.target.closest('[data-open]');
    if(o){
      var t=o.dataset.open;
      if(t==='order')openOrderForm(o.dataset.mode||'out',null,o.dataset.party?{party:o.dataset.party}:null);
      else if(t==='product')openProductForm(null);
      else if(t==='lead')openLeadForm(null,o.dataset.mode);
      else if(t==='contact')openContactForm(null,conMode);
      return;
    }
    var ts=e.target.closest('[data-toast]');if(ts)toast(ts.dataset.toast);
  },{signal:signal});

  /* =============== overview =============== */
  var OV={};
  var ovRange='This week',ovSel=2,ch=$('#ovChart'),lb=$('#ovLabels');
  function overviewData(range){
    var start=rangeStart(range),end=rangeEnd(range),duration=end-start,bounds=[];
    if(range==='Today')bounds.push({start:start,end:end,label:'Today'});
    else if(range==='This week'){
      for(var d=new Date(start);d<end;d=addDays(d,1))bounds.push({start:new Date(d),end:addDays(d,1),label:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][bounds.length]});
    }else if(range==='This month'){
      for(var w=0,d2=new Date(start);d2<end;w++,d2=addDays(d2,7))bounds.push({start:new Date(d2),end:new Date(Math.min(+addDays(d2,7),+end)),label:'Week '+(w+1)});
    }else{
      for(var m=new Date(start);m<end;m=new Date(m.getFullYear(),m.getMonth()+1,1)){
        var next=new Date(m.getFullYear(),m.getMonth()+1,1);
        bounds.push({start:new Date(m),end:next,label:range==='This quarter'?MON[m.getMonth()]:MON[m.getMonth()]});
      }
    }
    var sales=orders.out.filter(function(o){return o.s!=='Cancelled'&&inRange(o.date,range)});
    var prevStart=new Date(+start-duration),prevEnd=start;
    var previous=orders.out.filter(function(o){var dt=parse(o.date);return o.s!=='Cancelled'&&dt>=prevStart&&dt<prevEnd});
    var vals=bounds.map(function(b){return sum(sales.filter(function(o){var dt=parse(o.date);return dt>=b.start&&dt<b.end}),function(o){return o.a})/1e5});
    var total=sum(sales,function(o){return o.a}),prevTotal=sum(previous,function(o){return o.a});
    var orderCount=orders.out.filter(function(o){return inRange(o.date,range)}).length+orders.in.filter(function(o){return inRange(o.date,range)}).length;
    var priorOrderCount=orders.out.concat(orders.in).filter(function(o){var dt=parse(o.date);return dt>=prevStart&&dt<prevEnd}).length;
    function change(a,b){return b?Math.round((a-b)/b*100)+'%':null}
    return {lab:bounds.map(function(b){return b.label}),v:vals,t:vals.map(function(v){return v*1.1}),o:bounds.map(function(b){return orders.out.filter(function(o){var dt=parse(o.date);return dt>=b.start&&dt<b.end}).length}),
      s:[[fmtL(total/1e5),change(total,prevTotal),prevTotal?'₹'+fmtL(prevTotal/1e5)+' previous period':'Calculated from saved sales orders'],[String(orderCount),change(orderCount,priorOrderCount),'Sales and purchase orders in selected range'],[String(leads.length),null,'Across all pipeline stages']]};
  }
  function renderOv(){
    var d=overviewData(ovRange);OV[ovRange]=d;
    $('#ovRange span').textContent=ovRange;
    $('#ovStats').innerHTML=ticks+stat('Sales revenue','<small>₹</small>'+d.s[0][0],d.s[0][1],d.s[0][2])+stat('Orders',d.s[1][0],d.s[1][1],d.s[1][2])+stat('New leads',d.s[2][0],d.s[2][1],d.s[2][2]);
    $$('.bcol',ch).forEach(function(c){c.remove()});lb.innerHTML='';
    var mx=Math.max.apply(null,d.v.concat(d.t,[1])),best=0;
    d.v.forEach(function(v,i){
      if(v>d.v[best])best=i;
      var top=Math.max(v,d.t[i]);
      var c=document.createElement('div');c.className='bcol';
      c.innerHTML='<div class="track" style="height:'+(top/mx*100)+'%"><div class="f" style="height:'+(v/top*100)+'%"></div></div>';
      c.addEventListener('mouseenter',function(){setTip(i)},{signal:signal});
      c.addEventListener('click',function(){setTip(i)},{signal:signal});
      ch.appendChild(c);
      var l=document.createElement('div');l.textContent=d.lab[i];lb.appendChild(l);
    });
    setTip(best);
  }
  function setTip(i){
    var d=overviewData(ovRange),cols=$$('.bcol',ch);if(!cols.length)return;
    i=Math.max(0,Math.min(cols.length-1,i));ovSel=i;
    cols.forEach(function(c,j){c.classList.toggle('on',j===i)});
    var c=cols[i],tip=$('#ovTip'),v=d.v[i],t=d.t[i],mx=Math.max.apply(null,d.v.concat(d.t,[1]));
    $('#ovTipV').innerHTML='₹'+fmtL(v)+' <span>'+d.o[i].toLocaleString('en-IN')+' sales orders</span>';
    $('#ovTipS').textContent=d.lab[i]+' · '+(t?Math.round(v/t*100):0)+'% of frontend target';
    var left=c.offsetLeft+c.offsetWidth/2;
    left=Math.max(0,Math.min(ch.offsetWidth-tip.offsetWidth,left));
    tip.style.left=left+'px';
    tip.style.top=Math.max(0,ch.offsetHeight*(1-Math.max(v,t)/mx)+28)+'px';
  }
  window.addEventListener('resize',function(){setTip(ovSel)},{signal:signal});
  $('#ovRange').addEventListener('click',function(){
    var b=this;
    showMenu(b,RANGES.map(function(r){return {label:r,on:r===ovRange,fn:function(){ovRange=r;renderOv()}}}));
  },{signal:signal});
  function ovList(t){
    var totals={};
    if(t==='products'){
      orders.out.forEach(function(o){(o.lines||[]).forEach(function(line){totals[line.p]=(totals[line.p]||0)+line.q})});
    }else{
      orders.out.forEach(function(o){totals[o.p]=(totals[o.p]||0)+o.a});
    }
    var rows=Object.keys(totals).sort(function(a,b){return totals[b]-totals[a]}).slice(0,3).map(function(name){
      var total=totals[name],all=sum(Object.keys(totals).map(function(key){return totals[key]}));
      return [name,number(total),all?number((total/all)*100)+'%':'0%'];
    });
    $('#ovList').innerHTML=rows.map(function(r,i){
      return '<div style="display:flex;align-items:center;gap:40px;margin-bottom:9px">'+
        '<div class="lrow '+(i===0?'sel':'dim')+'" style="flex:0 1 '+(i===0?'100%':(i===1?'60%':'45%'))+';'+(i===2?'opacity:.55':'')+'"><div class="bx">'+ini(r[0])+'</div><div class="nm">'+esc(r[0])+'</div></div>'+
        '<div class="lnum" style="margin-left:auto;opacity:'+(i===0?1:(i===1?.75:.4))+'"><b>'+r[1]+'</b><span>'+r[2]+'</span></div></div>';
    }).join('');
  }
  $('#ovTabs').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    $$('#ovTabs button').forEach(function(x){x.classList.toggle('active',x===b)});ovList(b.dataset.t)},{signal:signal});

  /* =============== orders =============== */
  var ordMode='out',ordF='All',ordRange='This month';
  function ordFilters(){return ['All'].concat(ORD_ST[ordMode])}
  function renderOrders(){
    var isOut=ordMode==='out';
    $('#ordRange span').textContent=ordRange;
    $$('#ordSeg button').forEach(function(x){x.classList.toggle('active',x.dataset.m===ordMode)});
    $('#ordNew span').textContent=isOut?'New sales order':'New purchase order';
    $('#ordNew').dataset.mode=ordMode;
    var inR=orders[ordMode].filter(function(o){return inRange(o.date,ordRange)});
    var live=inR.filter(function(o){return o.s!=='Cancelled'});
    var value=sum(live,function(o){return o.a});
    var unpaid=live.filter(function(o){return o.pay==='Unpaid'}),partial=live.filter(function(o){return o.pay==='Partial'});
    var parties={};inR.forEach(function(o){parties[o.p]=1});
    var rl=ordRange.toLowerCase();
    if(isOut){
      var toF=live.filter(function(o){return o.s==='Pending'||o.s==='Processing'});
      $('#ordStats').innerHTML=ticks+
        stat('Sales orders',inR.length,null,'Across '+Object.keys(parties).length+' customers '+rl)+
        stat('Order value',money(value),null,live.length?'Avg '+inr(value/live.length)+' per order':'No orders '+rl)+
        stat('To fulfil',toF.length,null,live.filter(function(o){return o.s==='Shipped'}).length+' shipped, awaiting delivery')+
        stat('Unpaid',money(sum(unpaid,function(o){return o.a})),null,unpaid.length+' unpaid · '+partial.length+' partially paid');
    }else{
      var tr=live.filter(function(o){return o.s==='Ordered'||o.s==='In transit'});
      $('#ordStats').innerHTML=ticks+
        stat('Purchase orders',inR.length,null,'Across '+Object.keys(parties).length+' vendors '+rl)+
        stat('Spend',money(value),null,live.length?'Avg '+inr(value/live.length)+' per order':'No orders '+rl)+
        stat('Incoming',tr.length,null,live.filter(function(o){return o.s==='In transit'}).length+' in transit')+
        stat('Payables',money(sum(unpaid,function(o){return o.a})),null,unpaid.length+' unpaid · '+partial.length+' partially paid');
    }
    if(ordFilters().indexOf(ordF)<0)ordF='All';
    $('#ordFilter').innerHTML=ordFilters().map(function(f){return '<button type="button" class="'+(f===ordF?'active':'')+'" data-f="'+f+'">'+f+'</button>'}).join('');
    $('#ordHead').innerHTML='<tr><th>Order</th><th>'+(isOut?'Customer':'Vendor')+'</th><th>Date</th><th class="num">'+(isOut?'Items':'Units')+'</th><th class="num">Amount</th><th>Payment</th><th>Status</th><th></th></tr>';
    var q=$('#ordQ').value.trim().toLowerCase();
    var rows=inR.filter(function(o){return (ordF==='All'||o.s===ordF)&&(!q||(o.id+' '+o.p).toLowerCase().indexOf(q)>-1)})
      .sort(function(a,b){return a.date<b.date?1:(a.date>b.date?-1:(a.id<b.id?1:-1))});
    $('#ordBody').innerHTML=rows.length?rows.map(function(o){
      return '<tr data-id="'+o.id+'"><td><div class="cell-id"><div class="bx">'+(isOut?'SO':'PO')+'</div><div><b>'+o.id+'</b><span>'+(isOut?'Sales':'Purchase')+'</span></div></div></td>'+
      '<td>'+esc(o.p)+'</td><td class="muted">'+fmtD(o.date)+'</td><td class="num">'+number(o.i)+'</td><td class="num" style="font-weight:500">'+inr(o.a)+'</td>'+
      '<td><button type="button" class="pill click '+stColor[o.pay]+'" data-act="pay" aria-label="Change payment status"><i></i>'+o.pay+caret+'</button></td>'+
      '<td><button type="button" class="pill click '+stColor[o.s]+'" data-act="st" aria-label="Change order status"><i></i>'+o.s+caret+'</button></td>'+
      '<td class="num"><button type="button" class="dots" data-act="more" aria-label="More actions">'+dotsIc+'</button></td></tr>';
    }).join(''):'<tr><td colspan="8" class="empty">No orders for '+rl+(ordF!=='All'||q?' matching your filters':'')+'</td></tr>';
    $('#ordCount').textContent='Showing '+rows.length+' of '+inR.length+' orders · '+ordRange;
  }
  function findOrder(id){var l=orders[ordMode];for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return null}
  $('#ordSeg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;ordMode=b.dataset.m;ordF='All';renderOrders()},{signal:signal});
  $('#ordFilter').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;ordF=b.dataset.f;renderOrders()},{signal:signal});
  $('#ordQ').addEventListener('input',renderOrders,{signal:signal});
  $('#ordRange').addEventListener('click',function(){
    showMenu(this,RANGES.map(function(r){return {label:r,on:r===ordRange,fn:function(){ordRange=r;renderOrders()}}}));
  },{signal:signal});
  $('#ordBody').addEventListener('click',function(e){
    var tr=e.target.closest('tr[data-id]');if(!tr)return;
    var o=findOrder(tr.dataset.id),mode=ordMode;if(!o)return;
    var a=e.target.closest('[data-act]');
    if(!a){openOrderForm(mode,o);return}
    if(a.dataset.act==='pay'){
      showMenu(a,[{head:'Payment status'}].concat(PAY.map(function(s){return {label:s,on:o.pay===s,dot:HEX[stColor[s]],fn:function(){
        if(o.pay===s)return;o.pay=s;persist('orders',Object.assign({mode:mode},o),o.id);renderOrders();toast(o.id+' payment marked '+s);}}})));
    }else if(a.dataset.act==='st'){
      showMenu(a,[{head:'Order status'}].concat(ORD_ST[mode].map(function(s){return {label:s,on:o.s===s,dot:HEX[stColor[s]],fn:function(){
        if(o.s===s)return;var previous=Object.assign({},o);o.s=s;syncOrderStock(previous,o,mode);persist('orders',Object.assign({mode:mode},o),o.id);renderOrders();toast(o.id+' status updated to '+s);}}})));
    }else{
      showMenu(a,[
        {label:'Edit order',fn:function(){openOrderForm(mode,o)}},
        'sep',
        {label:'Delete order',danger:true,fn:function(){
          confirmBox('Delete '+o.id+'?','This will permanently remove the order for '+o.p+' ('+inr(o.a)+'). This action cannot be undone.','Delete order',function(){
            if(o.stockApplied){var touched=[];moveStock(o,mode,-1,touched);touched.forEach(function(product){persist('products',product,product.id)})}
            var l=orders[mode],ix=l.indexOf(o);if(ix>-1)l.splice(ix,1);removePersisted('orders',mode+':'+o.id);renderOrders();renderInv();toast(o.id+' deleted');
          });
        }}
      ]);
    }
  },{signal:signal});

  /* =============== inventory =============== */
  var invF='All';
  function pStatus(p){return p.st===0?['Out of stock','red']:(p.st<=p.r?['Low stock','amber']:['In stock','green'])}
  function lowList(){return products.filter(function(p){return p.st<=p.r})}
  function renderInv(){
    var low=lowList(),out=products.filter(function(p){return p.st===0});
    var stockVal=sum(products,function(p){return p.st*p.cost});
    $('#invStats').innerHTML=ticks+
      stat('Products',products.length,null,CATS.filter(function(c){return products.some(function(p){return p.c===c})}).length+' categories')+
      stat('Stock value',money(stockVal),null,'At cost price')+
      stat('Low / Out of stock',low.length,null,out.length+' item'+(out.length===1?'':'s')+' out of stock');
    $('#ovLow').textContent=low.length?low.length+' product'+(low.length===1?' is':'s are')+' below reorder level':'All products are above reorder level';
    var cats=['All'].concat(CATS.filter(function(c){return products.some(function(p){return p.c===c})}));
    if(cats.indexOf(invF)<0)invF='All';
    $('#invFilter').innerHTML=cats.map(function(c){return '<button type="button" class="'+(c===invF?'active':'')+'" data-f="'+c+'">'+c+'</button>'}).join('');
    var q=$('#invQ').value.trim().toLowerCase();
    var rows=products.filter(function(p){return (invF==='All'||p.c===invF)&&(!q||(p.n+' '+p.k).toLowerCase().indexOf(q)>-1)});
    $('#invBody').innerHTML=rows.length?rows.map(function(p){
      var s=pStatus(p),pct=p.mx?Math.min(100,p.st/p.mx*100):0,col=s[1]==='green'?'#4a90f0':(s[1]==='amber'?'#d98a12':'#e0483e');
      return '<tr data-i="'+products.indexOf(p)+'"><td><div class="cell-id"><div class="bx">'+ini(p.n)+'</div><div><b>'+esc(p.n)+'</b><span>'+esc(p.k)+' · '+esc(p.c)+'</span></div></div></td>'+
      '<td><span class="sbar"><i style="width:'+pct+'%;background:'+col+'"></i></span><span style="font-size:13px">'+number(p.st)+'</span></td>'+
      '<td class="num">'+inr(p.p)+'</td><td class="muted">'+esc(p.v)+'</td><td><span class="pill '+s[1]+'"><i></i>'+s[0]+'</span></td>'+
      '<td class="num"><button type="button" class="dots" data-act="more" aria-label="More actions">'+dotsIc+'</button></td></tr>';
    }).join(''):'<tr><td colspan="6" class="empty">No products found</td></tr>';
    $('#invCount').textContent='Showing '+rows.length+' of '+products.length+' products';
    $('#invAlerts').innerHTML=low.length?low.map(function(p){
      return '<div class="mini"><div class="bx">'+ini(p.n)+'</div><div class="tx"><b>'+esc(p.n)+'</b><span>'+number(p.st)+' left · reorder at '+number(p.r)+'</span></div>'+
        '<span class="pill '+pStatus(p)[1]+'"><i></i>'+(p.st===0?'Out':'Low')+'</span><button type="button" class="btn sm" data-re="'+products.indexOf(p)+'">Reorder</button></div>';
    }).join(''):'<div class="muted" style="padding:24px 8px;font-size:13px">No items need reordering.</div>';
    var cv=CATS.map(function(c){return [c,sum(products.filter(function(p){return p.c===c}),function(p){return p.st*p.cost})]}).filter(function(c){return c[1]>0}).sort(function(a,b){return b[1]-a[1]});
    var cmax=cv.length?cv[0][1]:1;
    $('#invCats').innerHTML=cv.map(function(c,i){return '<div class="hbar"><span>'+c[0]+'</span><div class="tr"><i class="'+(i===0?'b':'')+'" style="width:'+(c[1]/cmax*100)+'%"></i></div><em>₹'+compact(c[1])+'</em></div>'}).join('');
  }
  function reLine(p){return {p:p.n,q:Math.max(p.mx-p.st,p.r,1),r:p.cost}}
  function reorder(p){openOrderForm('in',null,{party:p.v,lines:[reLine(p)]})}
  $('#invFilter').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;invF=b.dataset.f;renderInv()},{signal:signal});
  $('#invQ').addEventListener('input',renderInv,{signal:signal});
  $('#invAlerts').addEventListener('click',function(e){var b=e.target.closest('[data-re]');if(b)reorder(products[+b.dataset.re])},{signal:signal});
  $('#invBody').addEventListener('click',function(e){
    var tr=e.target.closest('tr[data-i]');if(!tr)return;var p=products[+tr.dataset.i];if(!p)return;
    var a=e.target.closest('[data-act]');
    if(!a){openProductForm(p);return}
    showMenu(a,[
      {label:'Edit product',fn:function(){openProductForm(p)}},
      {label:'Reorder',fn:function(){reorder(p)}},
      'sep',
      {label:'Delete product',danger:true,fn:function(){
        confirmBox('Delete '+p.n+'?','The product ('+p.k+') will be removed from inventory. Existing orders are not affected.','Delete product',function(){
          var ix=products.indexOf(p);if(ix>-1)products.splice(ix,1);if(p.id)removePersisted('products',p.id);renderInv();toast(p.n+' deleted');
        });
      }}
    ]);
  },{signal:signal});
  $('#bulkRe').addEventListener('click',function(){
    var low=lowList();if(!low.length){toast('No items need reordering');return}
    var g={},order=[];
    low.forEach(function(p){if(!g[p.v]){g[p.v]=[];order.push(p.v)}g[p.v].push(p)});
    showMenu(this,[{head:'Create purchase order for'}].concat(order.map(function(v){
      return {label:v+' · '+g[v].length+' item'+(g[v].length>1?'s':''),fn:function(){openOrderForm('in',null,{party:v,lines:g[v].map(reLine)})}};
    })));
  },{signal:signal});

  /* =============== leads =============== */
  function lakh(v){return v>=1e5?'₹'+compact(v):'₹'+Math.round(v/1000)+'K'}
  function renderLeads(){
    var open=leads.filter(function(l){return l.s!=='Acquired'&&l.s!=='Lost'});
    var won=leads.filter(function(l){return l.s==='Acquired'}),lost=leads.filter(function(l){return l.s==='Lost'});
    var vs=function(a){return sum(a,function(l){return l.v})};
    var rate=won.length+lost.length?Math.round(won.length/(won.length+lost.length)*100):0;
    $('#leadStats').innerHTML=ticks+
      stat('Open leads',open.length,null,'In active pipeline')+
      stat('Pipeline value',money(vs(open)),null,open.length?'Avg '+lakh(vs(open)/open.length)+' per lead':'No open leads')+
      stat('Acquired',won.length,null,lakh(vs(won))+' closed')+
      stat('Win rate',rate+'%',null,won.length+' won · '+lost.length+' lost');
    $('#board').innerHTML=stages.map(function(st,si){
      var ls=leads.filter(function(l){return l.s===st.k});
      return '<div class="col"><div class="col-h"><i style="background:'+st.c+'"></i><b>'+st.k+'</b><span class="cnt">'+ls.length+'</span><span class="amt">'+(ls.length?lakh(vs(ls)):'₹0')+'</span></div>'+
      ls.map(function(l){
        var idx=leads.indexOf(l),last=si>=stages.length-2;
        return '<div class="lcard'+(l.s==='Lost'?' lost':'')+'" data-i="'+idx+'"><div class="r1"><div><b>'+esc(l.n)+'</b><div class="ct">'+esc(l.p)+'</div></div><button type="button" class="dots" data-act="more" aria-label="Lead actions">'+dotsIc+'</button></div>'+
        '<div class="v">'+inr(l.v)+'</div><div class="r3">'+(l.tg?'<span class="tag">'+esc(l.tg)+'</span>':'')+'<span>'+esc(l.d)+'</span>'+
        (last?'':'<button type="button" class="mv" data-act="next">'+stages[si+1].k+' →</button>')+'</div></div>';
      }).join('')+'<button type="button" class="add-card" data-open="lead" data-mode="'+st.k+'">+ Add lead</button></div>';
    }).join('');
  }
  function setLeadStage(l,s,msg){l.s=s;persist('leads',l,l.id);renderLeads();toast(msg||(l.n+' moved to '+s))}
  $('#board').addEventListener('click',function(e){
    if(e.target.closest('[data-open]'))return;
    var card=e.target.closest('.lcard');if(!card)return;
    var l=leads[+card.dataset.i];if(!l)return;
    var a=e.target.closest('[data-act]');
    if(!a){openLeadForm(l);return}
    if(a.dataset.act==='next'){var si=SK.indexOf(l.s);setLeadStage(l,SK[si+1]);return}
    showMenu(a,[
      {label:'Edit lead',fn:function(){openLeadForm(l)}},
      l.s==='Lost'
        ?{label:'Reopen lead',fn:function(){setLeadStage(l,l.prev&&l.prev!=='Lost'?l.prev:'New',l.n+' reopened')}}
        :{label:'Mark as lost',fn:function(){l.prev=l.s;setLeadStage(l,'Lost',l.n+' marked as lost')}},
      'sep',
      {label:'Delete lead',danger:true,fn:function(){
        confirmBox('Delete '+l.n+'?','This lead and its details will be permanently removed from the pipeline.','Delete lead',function(){
          var ix=leads.indexOf(l);if(ix>-1)leads.splice(ix,1);if(l.id)removePersisted('leads',l.id);renderLeads();toast(l.n+' deleted');
        });
      }}
    ]);
  },{signal:signal});

  /* =============== contacts =============== */
  var conMode='customer',conF='All',conSel=0;
  function conList(m){return (m||conMode)==='customer'?customers:vendors}
  function renderCon(){
    var list=conList(),isC=conMode==='customer';
    $$('#conSeg button').forEach(function(x){x.classList.toggle('active',x.dataset.m===conMode)});
    $('#conH1').textContent=isC?'Customer':'Vendor';
    $('#conNewTxt').textContent=isC?'Add customer':'Add vendor';
    var q=$('#conQ').value.trim().toLowerCase();
    var rows=list.filter(function(c){return (conF==='All'||c.s===conF)&&(!q||(c.n+' '+c.c).toLowerCase().indexOf(q)>-1)});
    if(rows.indexOf(list[conSel])<0&&rows.length)conSel=list.indexOf(rows[0]);
    $('#conBody').innerHTML=rows.length?rows.map(function(c){var i=list.indexOf(c);
      return '<tr data-i="'+i+'" class="'+(i===conSel?'sel':'')+'"><td><div class="cell-id"><div class="bx">'+ini(c.n)+'</div><div><b>'+esc(c.n)+'</b><span>'+esc(c.p)+'</span></div></div></td><td class="muted">'+esc(c.c)+'</td>'+
      '<td class="num">'+c.o+'</td><td class="num" style="font-weight:500">'+inr(c.v)+'</td><td class="num '+(c.d?'':'muted')+'">'+(c.d?inr(c.d):'—')+'</td><td><span class="pill '+stColor[c.s]+'"><i></i>'+c.s+'</span></td></tr>';
    }).join(''):'<tr><td colspan="6" class="empty">No records found</td></tr>';
    $('#conCount').textContent='Showing '+rows.length+' of '+list.length+' '+(isC?'customers':'vendors');
    var c=rows.length?list[conSel]:null;
    if(!c){$('#conDetail').innerHTML='<div class="muted" style="padding:40px 8px">Select a record to see details</div>';return}
    var h=c.o?history.map(function(x){return isC?x:[x[0].replace('Order delivered','Stock received').replace('Payment received','Payment made').replace('Order shipped','Order dispatched by vendor').replace('Proposal accepted','Rate contract signed'),x[1].replace('SO-','PO-'),x[2]]})
      :[['Contact created','Added by Pratham M.','Today']];
    $('#conDetail').innerHTML=
      '<div class="cd-head"><div class="cd-av">'+ini(c.n)+'</div><div style="flex:1;min-width:0"><h3>'+esc(c.n)+'</h3><div class="psub" style="margin-top:4px">'+(isC?'Customer':'Vendor')+' · '+esc(c.c)+'</div></div><span class="pill '+stColor[c.s]+'"><i></i>'+c.s+'</span></div>'+
      '<div style="display:flex;gap:8px;padding:0 8px 18px"><button type="button" class="btn" style="flex:1" id="cdEdit">Edit details</button><button type="button" class="btn dark" style="flex:1" data-open="order" data-mode="'+(isC?'out':'in')+'" data-party="'+esc(c.n)+'">New order</button></div>'+
      '<div class="kv"><span>Contact person</span><b style="font-weight:500">'+esc(c.p||'—')+'</b></div><div class="kv"><span>Email</span><div>'+esc(c.e||'—')+'</div></div><div class="kv"><span>Phone</span><div>'+esc(c.ph||'—')+'</div></div>'+
      '<div class="kv"><span>GSTIN</span><div>'+esc(c.g||'—')+'</div></div><div class="kv"><span>Payment terms</span><div>'+esc(c.t)+'</div></div>'+
      '<div class="cstats"><div><span>Orders</span><b>'+c.o+'</b></div><div><span>'+(isC?'Lifetime value':'Total spend')+'</span><b>'+(c.v?lakh(c.v):'₹0')+'</b></div><div><span>'+(isC?'Receivable':'Payable')+'</span><b>'+(c.d?lakh(c.d):'₹0')+'</b></div></div>'+
      '<div class="hist"><h4>History</h4>'+h.map(function(x,i){return '<div class="ti"><i class="dt" style="'+(i===0?'background:var(--blue)':'')+'"></i><div><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></div><em>'+x[2]+'</em></div>'}).join('')+'</div>';
  }
  $('#conSeg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;conMode=b.dataset.m;conSel=0;renderCon()},{signal:signal});
  $('#conFilter').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    $$('#conFilter button').forEach(function(x){x.classList.toggle('active',x===b)});conF=b.dataset.f;renderCon()},{signal:signal});
  $('#conQ').addEventListener('input',renderCon,{signal:signal});
  $('#conBody').addEventListener('click',function(e){var r=e.target.closest('tr[data-i]');if(!r)return;conSel=+r.dataset.i;renderCon()},{signal:signal});
  $('#conDetail').addEventListener('click',function(e){if(e.target.closest('#cdEdit'))openContactForm(conList()[conSel],conMode)},{signal:signal});

  /* =============== analysis =============== */
  var AP={},AS={},FUN={};
  var FN=['New leads','Contacted','Proposal','Negotiation','Acquired'];
  var CSH=[0,0,0,0,0];
  var REG=[];
  var AN_CATS=[];
  var anP='12M',show={rev:true,tgt:true,out:true,inn:true};
  function pctCh(a,b){return b?Math.abs(Math.round((a-b)/b*100))+'%':(a?'—':'0%')}
  function analysisBounds(period){
    var end=addDays(TODAY,1),start;
    if(period==='12M')start=new Date(TODAY.getFullYear(),TODAY.getMonth()-11,1);
    else start=addDays(TODAY,period==='30D'?-29:-6);
    var duration=+end-+start,prevStart=new Date(+start-duration),labels=[],buckets=[];
    if(period==='12M'){
      for(var m=new Date(start);m<end;m=new Date(m.getFullYear(),m.getMonth()+1,1)){
        var next=new Date(m.getFullYear(),m.getMonth()+1,1);buckets.push({start:new Date(m),end:next,label:MON[m.getMonth()]});
      }
    }else if(period==='30D'){
      for(var d=new Date(start);d<end;d=addDays(d,7)){
        var wkEnd=new Date(Math.min(+addDays(d,7),+end));buckets.push({start:new Date(d),end:wkEnd,label:'Wk '+(buckets.length+1)});
      }
    }else{
      for(var day=new Date(start);day<end;day=addDays(day,1))buckets.push({start:new Date(day),end:addDays(day,1),label:day.getDate()+' '+MON[day.getMonth()]});
    }
    return {start:start,end:end,prevStart:prevStart,prevEnd:start,duration:duration,buckets:buckets};
  }
  function inBounds(order,start,end){var date=parse(order.date);return date>=start&&date<end}
  function buildAnalysis(period){
    var b=analysisBounds(period),sales=orders.out.filter(function(o){return o.s!=='Cancelled'}),purchases=orders.in;
    var current=sales.filter(function(o){return inBounds(o,b.start,b.end)}),previous=sales.filter(function(o){return inBounds(o,b.prevStart,b.prevEnd)});
    var revenue=sum(current,function(o){return o.a}),prevRevenue=sum(previous,function(o){return o.a});
    function marginFor(rows){return sum(rows,function(o){return sum(o.lines||[],function(line){var product=prodBy(line.p),unitCost=product?product.cost:line.r*0.62;return (line.r-unitCost)*line.q})})}
    var marginValue=marginFor(current),prevMargin=marginFor(previous);
    var prevCount=previous.length,leadsClosed=leads.filter(function(l){return l.s==='Acquired'||l.s==='Lost'}),won=leads.filter(function(l){return l.s==='Acquired'});
    var counts=[];for(var si=0;si<5;si++)counts.push(leads.filter(function(l){return l.s!=='Lost'&&SK.indexOf(l.s)>=si}).length);
    var categoryTotals={};current.forEach(function(o){(o.lines||[]).forEach(function(line){var p=prodBy(line.p),cat=p?p.c:'Other';categoryTotals[cat]=(categoryTotals[cat]||0)+line.r*line.q})});
    var categoryRows=Object.keys(categoryTotals).map(function(name){return [name,categoryTotals[name]]}).sort(function(a,b){return b[1]-a[1]}).slice(0,5),catTotal=sum(categoryRows,function(row){return row[1]});
    AN_CATS=categoryRows.map(function(row){return row[0]});
    CSH=categoryRows.map(function(row){return catTotal?row[1]/catTotal*100:0});
    while(CSH.length<5)CSH.push(0);
    REG=[];var regionTotals={};current.forEach(function(o){var contact=customers.find(function(c){return c.n===o.p});var region=contact?(contact.st||contact.c):'Other';regionTotals[region]=(regionTotals[region]||0)+o.a});
    REG=Object.keys(regionTotals).map(function(name){return [name,name.slice(0,2).toUpperCase(),regionTotals[name]/(revenue||1)*100,regionTotals[name]]}).sort(function(a,b){return b[3]-a[3]}).slice(0,4);
    AP[period]={lab:b.buckets.map(function(bucket){return bucket.label}),r:b.buckets.map(function(bucket){return sum(sales.filter(function(o){return inBounds(o,bucket.start,bucket.end)}),function(o){return o.a})/1e5}),
      t:b.buckets.map(function(bucket){return sum(sales.filter(function(o){return inBounds(o,bucket.start,bucket.end)}),function(o){return o.a})/1e5*1.1}),
      o:b.buckets.map(function(bucket){return orders.out.filter(function(o){return inBounds(o,bucket.start,bucket.end)}).length}),
      i:b.buckets.map(function(bucket){return purchases.filter(function(o){return inBounds(o,bucket.start,bucket.end)}).length}),name:period==='12M'?'Last 12 months':period==='30D'?'Last 30 days':'Last 7 days'};
    var winRate=leadsClosed.length?won.length/leadsClosed.length*100:0;
    AS[period]={prev:prevRevenue/1e5,mg:[revenue?marginValue/revenue*100:0,prevRevenue?prevMargin/prevRevenue*100:0],aov:[current.length?revenue/current.length/1000:0,prevCount?prevRevenue/prevCount/1000:0],win:[winRate,winRate]};
    FUN[period]=counts;
  }
  function renderAnalysis(){
    buildAnalysis(anP);
    var d=AP[anP],s=AS[anP],rev=sum(d.r);
    $('#anStats').innerHTML=ticks+
      stat('Revenue','<small>₹</small>'+fmtL(rev),pctCh(rev,s.prev),'₹'+fmtL(s.prev)+' previous period',rev<s.prev)+
      stat('Gross margin',number(s.mg[0])+'%',number(Math.abs(s.mg[0]-s.mg[1]))+' pts',number(s.mg[1])+'% previous period',s.mg[0]<s.mg[1])+
      stat('Avg. order value','<small>₹</small>'+number(s.aov[0])+'K',pctCh(s.aov[0],s.aov[1]),'₹'+number(s.aov[1])+'K previous period',s.aov[0]<s.aov[1])+
      stat('Lead win rate',s.win[0].toFixed(0)+'%',null,leads.filter(function(l){return l.s==='Acquired'}).length+' acquired leads across all time');
    var f=FUN[anP];$('#funInfo').textContent='Overall conversion '+(f[0]?((f[4]/f[0])*100).toFixed(1):'0.0')+'% · hover a stage for details, click to open Leads';
    $('#funPeriod').textContent=d.name;
    renderLine();renderBars();renderFunnel();renderCats();
    $('#anRegions').innerHTML=REG.map(function(r){return '<div class="mini"><div class="bx">'+r[1]+'</div><div class="tx"><b>'+r[0]+'</b><span>'+number(r[2])+'% of revenue</span></div><b style="font-weight:500">₹'+fmtL(rev*r[2]/100)+'</b></div>'}).join('');
  }
  function niceStep(x){if(!isFinite(x)||x<=0)return 1;var p=Math.pow(10,Math.floor(Math.log10(x))),n=x/p;return (n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*p}
  function renderLine(){
    var box=$('#lineChart'),W=box.clientWidth;if(!W)return;
    var d=AP[anP],H=260,pl=48,pr=14,pt=14,pb=30,n=d.r.length;
    var step=niceStep(Math.max.apply(null,d.r.concat(d.t))*1.1/4),max=step*4;
    var X=function(i){return pl+(W-pl-pr)*(n===1?.5:i/(n-1))},Y=function(v){return pt+(H-pt-pb)*(1-v/max)};
    var path=function(a){return a.map(function(v,i){return (i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)}).join(' ')};
    var s='<svg width="'+W+'" height="'+H+'" style="display:block;cursor:crosshair" role="img" aria-label="Revenue trend chart">'+
      '<defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2684ff" stop-opacity=".18"/><stop offset="1" stop-color="#2684ff" stop-opacity="0"/></linearGradient></defs>';
    for(var g=0;g<=4;g++){var gy=Y(step*g);s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+gy+'" y2="'+gy+'" stroke="#efefef"/><text x="'+(pl-10)+'" y="'+(gy+4)+'" text-anchor="end" font-size="11" fill="#a6a6a6">'+(g?'₹'+fmtL(step*g):'0')+'</text>'}
    var k=Math.max(1,Math.ceil(n*44/(W-pl-pr)));
    d.lab.forEach(function(l,i){if(i%k===0)s+='<text x="'+X(i)+'" y="'+(H-6)+'" text-anchor="middle" font-size="11" fill="#7a7a7a">'+l+'</text>'});
    if(show.rev)s+='<path d="'+path(d.r)+' L'+X(n-1)+' '+Y(0)+' L'+X(0)+' '+Y(0)+' Z" fill="url(#ga)"/>';
    if(show.tgt)s+='<path d="'+path(d.t)+'" fill="none" stroke="#9cc3e8" stroke-width="2" stroke-dasharray="5 5"/>';
    if(show.rev)s+='<path d="'+path(d.r)+'" fill="none" stroke="#2684ff" stroke-width="2.5" stroke-linejoin="round"/>';
    s+='<line id="lGuide" y1="'+pt+'" y2="'+(H-pb)+'" stroke="#cfcfcf" stroke-dasharray="3 3" visibility="hidden"/>'+
       '<circle id="lDotT" r="4.5" fill="#fff" stroke="#9cc3e8" stroke-width="2.5" visibility="hidden"/>'+
       '<circle id="lDotR" r="5" fill="#fff" stroke="#2684ff" stroke-width="2.5" visibility="hidden"/>'+
       '<rect x="0" y="0" width="'+W+'" height="'+H+'" fill="transparent"/></svg><div class="ctip" id="lTip"></div>';
    box.innerHTML=s;
    var svg=$('svg',box),tip=$('#lTip');
    function at(i){
      var gx=X(i),gl=$('#lGuide',box),dr=$('#lDotR',box),dt=$('#lDotT',box);
      gl.setAttribute('x1',gx);gl.setAttribute('x2',gx);gl.setAttribute('visibility','visible');
      dr.setAttribute('cx',gx);dr.setAttribute('cy',Y(d.r[i]));dr.setAttribute('visibility',show.rev?'visible':'hidden');
      dt.setAttribute('cx',gx);dt.setAttribute('cy',Y(d.t[i]));dt.setAttribute('visibility',show.tgt?'visible':'hidden');
      var diff=(d.r[i]-d.t[i])/d.t[i]*100;
      tip.innerHTML='<b>'+d.lab[i]+'</b>'+
        (show.rev?'<div class="cr"><i style="background:#2684ff"></i>Revenue<em>₹'+fmtL(d.r[i])+'</em></div>':'')+
        (show.tgt?'<div class="cr"><i style="background:#b8d5ee"></i>Target<em>₹'+fmtL(d.t[i])+'</em></div>':'')+
        (show.rev&&show.tgt?'<div class="cd '+(diff>=0?'pos':'neg')+'">'+(diff>=0?'+':'')+diff.toFixed(1)+'% vs target</div>':'');
      tip.classList.add('show');
      var tw=tip.offsetWidth,th=tip.offsetHeight,left=gx+14;
      if(left+tw>W)left=gx-14-tw;
      var ys=[];if(show.rev)ys.push(Y(d.r[i]));if(show.tgt)ys.push(Y(d.t[i]));
      var top=Math.min.apply(null,ys)-th/2;
      tip.style.left=Math.max(0,left)+'px';tip.style.top=Math.max(0,Math.min(H-th,top))+'px';
    }
    function hide(){tip.classList.remove('show');['#lGuide','#lDotR','#lDotT'].forEach(function(id){$(id,box).setAttribute('visibility','hidden')})}
    svg.addEventListener('mousemove',function(e){var r=svg.getBoundingClientRect();
      var i=Math.round((e.clientX-r.left-pl)/(W-pl-pr)*(n-1));at(Math.max(0,Math.min(n-1,i)))},{signal:signal});
    svg.addEventListener('mouseleave',hide,{signal:signal});
  }
  function renderBars(){
    var d=AP[anP],vis=[].concat(show.out?d.o:[],show.inn?d.i:[]),mx=Math.max(1,Math.max.apply(null,vis))*1.08;
    $('#gbars').innerHTML=d.o.map(function(v,i){
      return '<div class="gb" data-i="'+i+'">'+(show.out?'<i class="b" style="height:'+(v/mx*100)+'%"></i>':'')+(show.inn?'<i style="height:'+(d.i[i]/mx*100)+'%"></i>':'')+'</div>';
    }).join('');
    $('#glabels').innerHTML=d.lab.map(function(l){return '<div>'+l+'</div>'}).join('');
    $('#gTip').classList.remove('show');
  }
  $('#gbars').addEventListener('mousemove',function(e){
    var g=e.target.closest('.gb');if(!g)return;
    var d=AP[anP],i=+g.dataset.i,tip=$('#gTip'),wrap=$('#gwrap');
    $$('#gbars .gb').forEach(function(x){x.classList.toggle('dim',x!==g)});
    var net=d.o[i]-d.i[i];
    tip.innerHTML='<b>'+d.lab[i]+'</b>'+
      (show.out?'<div class="cr"><i style="background:#2684ff"></i>Sales (Out)<em>'+d.o[i]+' orders</em></div>':'')+
      (show.inn?'<div class="cr"><i style="background:#b8d5ee"></i>Purchase (In)<em>'+d.i[i]+' orders</em></div>':'')+
      (show.out&&show.inn?'<div class="cd" style="color:var(--m)">Ratio '+(d.o[i]/d.i[i]).toFixed(1)+' : 1 · net '+(net>=0?'+':'')+net+'</div>':'');
    tip.classList.add('show');
    var tw=tip.offsetWidth,th=tip.offsetHeight,cx=g.offsetLeft+g.offsetWidth/2;
    var hs=$$('i',g).map(function(x){return x.offsetHeight}),top=wrap.offsetHeight-Math.max.apply(null,hs.concat([0]))-th-10;
    tip.style.left=Math.max(0,Math.min(wrap.offsetWidth-tw,cx-tw/2))+'px';
    tip.style.top=Math.max(0,top)+'px';
  },{signal:signal});
  $('#gbars').addEventListener('mouseleave',function(){$$('#gbars .gb').forEach(function(x){x.classList.remove('dim')});$('#gTip').classList.remove('show')},{signal:signal});
  function funDefault(){var f=FUN[anP];$('#funInfo').textContent='Overall conversion '+(f[0]?(f[4]/f[0]*100).toFixed(1):'0.0')+'% · hover a stage for details, click to open Leads'}
  function renderFunnel(){
    var f=FUN[anP];
    $('#funnel').innerHTML=f.map(function(v,i){
      return '<div class="fs" data-i="'+i+'"><span class="fl">'+FN[i]+'</span><div style="flex:1"><div class="fb'+(i===4?' b':'')+'" style="width:'+(f[0]?Math.max(18,v/f[0]*100):18)+'%">'+v+'</div></div><span class="fv">'+(i?(f[i-1]?Math.round(v/f[i-1]*100):0)+'%':'100%')+'</span></div>';
    }).join('');
    funDefault();
  }
  $('#funnel').addEventListener('mouseover',function(e){
    var r=e.target.closest('.fs');if(!r)return;var f=FUN[anP],i=+r.dataset.i;
    $('#funnel').classList.add('hovering');$$('#funnel .fs').forEach(function(x){x.classList.toggle('hov',x===r)});
    $('#funInfo').textContent=i===0?FN[0]+' · '+f[0]+' leads entered the pipeline':FN[i]+' · '+f[i]+' leads · '+Math.round(f[i]/f[i-1]*100)+'% of '+FN[i-1]+' · '+(f[i-1]-f[i])+' dropped';
  },{signal:signal});
  $('#funnel').addEventListener('mouseleave',function(){$('#funnel').classList.remove('hovering');$$('#funnel .fs').forEach(function(x){x.classList.remove('hov')});funDefault()},{signal:signal});
  $('#funnel').addEventListener('click',function(e){if(e.target.closest('.fs'))go('leads')},{signal:signal});
  var catSel=0;
  function renderCats(){
    var rev=sum(AP[anP].r);
    $('#anCats').innerHTML=AN_CATS.map(function(c,i){return '<div class="hbar ia" data-i="'+i+'"><span>'+esc(c)+'</span><div class="tr"><i class="'+(i===catSel?'b':'')+'" style="width:'+(CSH[i]/Math.max(CSH[0],1)*100)+'%"></i></div><em>₹'+fmtL(rev*CSH[i]/100)+'</em></div>'}).join('')||'<div class="muted">No sales in this period.</div>';
    catSel=Math.min(catSel,Math.max(0,AN_CATS.length-1));if(AN_CATS.length)catInfo(catSel);else $('#catInfo').textContent='No category sales in this period.';
  }
  function catInfo(i){var rev=sum(AP[anP].r);
    $$('#anCats .hbar').forEach(function(x,j){$('i',x).classList.toggle('b',j===i)});
    if(!AN_CATS[i])return;
    $('#catInfo').textContent=AN_CATS[i]+' · ₹'+fmtL(rev*CSH[i]/100)+' · '+number(CSH[i])+'% of sales';}
  $('#anCats').addEventListener('mouseover',function(e){var r=e.target.closest('.hbar');if(r)catInfo(+r.dataset.i)},{signal:signal});
  $('#anCats').addEventListener('mouseleave',function(){catInfo(catSel)},{signal:signal});
  $('#anCats').addEventListener('click',function(e){var r=e.target.closest('.hbar');if(r){catSel=+r.dataset.i;catInfo(catSel)}},{signal:signal});
  $('#anSeg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    $$('#anSeg button').forEach(function(x){x.classList.toggle('active',x===b)});anP=b.dataset.p;renderAnalysis()},{signal:signal});
  var PAIR={rev:'tgt',tgt:'rev',out:'inn',inn:'out'};
  $$('.lg').forEach(function(b){b.addEventListener('click',function(){
    var k=b.dataset.s;
    if(show[k]&&!show[PAIR[k]]){toast('At least one series must stay visible');return}
    show[k]=!show[k];b.classList.toggle('off',!show[k]);b.setAttribute('aria-pressed',String(show[k]));
    if(k==='rev'||k==='tgt')renderLine();else renderBars();
  },{signal:signal})});
  var rz;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(renderLine,120)},{signal:signal});

  /* =============== drawer & forms =============== */
  var drSave=null,drMode='out';
  function openDrawer(title,html,saveLabel,onSave){
    closeMenu();
    $('#drTitle').textContent=title;$('#drBody').innerHTML=html;$('#drSave').textContent=saveLabel||'Save';drSave=onSave;
    $('#drawer').classList.add('open');$('#overlay').classList.add('open');$('#drawer').setAttribute('aria-hidden','false');
    $('#drBody').scrollTop=0;
  }
  function closeDrawer(){
    $('#drawer').classList.remove('open');$('#drawer').setAttribute('aria-hidden','true');drSave=null;
    if(!$('#modal').classList.contains('open'))$('#overlay').classList.remove('open');
  }
  $('#drSave').addEventListener('click',function(){if(drSave&&drSave()===false)return;closeDrawer()},{signal:signal});
  $('#overlay').addEventListener('click',function(){if($('#modal').classList.contains('open')){closeModal();return}closeDrawer()},{signal:signal});
  $('#drClose').addEventListener('click',closeDrawer,{signal:signal});$('#drCancel').addEventListener('click',closeDrawer,{signal:signal});
  $('#drBody').addEventListener('submit',function(e){e.preventDefault()},{signal:signal});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(menuAnchor){closeMenu();return}if($('#modal').classList.contains('open')){closeModal();return}closeDrawer()}},{signal:signal});

  function opts(a,sel){if(sel&&a.indexOf(sel)<0)a=[sel].concat(a);return a.map(function(o){return '<option'+(o===sel?' selected':'')+'>'+esc(o)+'</option>'}).join('')}
  function F(l,inner){return '<div class="fld"><label>'+l+'</label>'+inner+'</div>'}
  function I(n,v,a){return '<input name="'+n+'" value="'+esc(v)+'" '+(a||'')+'>'}
  function S(n,a,v){return '<select name="'+n+'">'+opts(a,v)+'</select>'}
  function T(n,v,ph){return '<textarea name="'+n+'" placeholder="'+esc(ph)+'">'+esc(v)+'</textarea>'}
  function V(n){var e=$('[name="'+n+'"]',$('#drBody'));return e?e.value.trim():''}
  function N(n){var x=parseFloat(V(n));return isFinite(x)&&x>0?x:0}
  function need(names){
    var ok=true;
    names.forEach(function(n){var e=$('[name="'+n+'"]',$('#drBody'));if(!e)return;var bad=!e.value.trim();e.classList.toggle('err',bad);if(bad)ok=false});
    if(!ok)toast('Please fill the required fields');return ok;
  }
  $('#drBody').addEventListener('input',function(e){if(e.target.classList)e.target.classList.remove('err');calcTotal()},{signal:signal});

  /* ---- order form ---- */
  function rateFor(name,mode){var p=prodBy(name);return p?(mode==='in'?p.cost:p.p):0}
  function itemRow(l,mode){
    var nm=l?l.p:(products[0]?products[0].n:'');
    return '<div class="ir"><select class="ip" aria-label="Product">'+opts(products.map(function(p){return p.n}),nm)+'</select>'+
      '<input class="iq" type="number" min="0.01" step="0.01" value="'+inputNumber(l?l.q:1)+'" aria-label="Quantity">'+
      '<input class="irt" type="number" min="0" step="0.01" value="'+inputNumber(l?l.r:rateFor(nm,mode))+'" aria-label="Rate">'+
      '<button type="button" class="dots rm" aria-label="Remove item">'+xIc+'</button></div>';
  }
  function readLines(){return $$('#fItems .ir').map(function(r){
    var q=round2($('.iq',r).value),rt=round2($('.irt',r).value);
    return {p:$('.ip',r).value,q:isFinite(q)&&q>0?q:0,r:isFinite(rt)&&rt>0?rt:0};
  })}
  function calcTotal(){var el=$('#fTotal');if(!el)return;
    var t=sum(readLines(),function(l){return l.q*l.r});
    el.textContent=inr(t*1.18);$('#fSub').textContent=inr(t)+' + GST '+inr(t*0.18);}
  function openOrderForm(mode,o,pre){
    if(!products.length){toast('Add a product to inventory first');return}
    var out=mode!=='in';drMode=mode;
    if(o)ensureLines(o,mode);
    var lines=o?o.lines:(pre&&pre.lines?pre.lines:[null]);
    var party=o?o.p:(pre&&pre.party)||'';
    var parties=(out?customers:vendors).map(function(c){return c.n});
    var html=(o?'':'<div class="fld"><label>Order type</label><div class="seg" style="width:100%"><button type="button" style="flex:1" class="'+(out?'active':'')+'" data-m="out">Sales (Out)</button><button type="button" style="flex:1" class="'+(out?'':'active')+'" data-m="in">Purchase (In)</button></div></div>')+
      F(out?'Customer':'Vendor',S('party',parties,party||parties[0]))+
      '<div class="g2">'+F('Order date',I('date',o?o.date:iso(TODAY),'type="date"'))+F(out?'Delivery date':'Expected arrival',I('del',o?o.del:iso(addDays(TODAY,7)),'type="date"'))+'</div>'+
      '<div class="fld" style="margin-bottom:8px"><label>Line items</label></div><div class="items" id="fItems"><div class="ih"><span>Product</span><span>Qty</span><span>Rate (₹)</span><span></span></div>'+
      lines.map(function(l){return itemRow(l,mode)}).join('')+'<button type="button" class="add" id="fAdd">+ Add item</button></div>'+
      '<div class="g2">'+F('Payment status',S('pay',PAY,o?o.pay:'Unpaid'))+F('Order status',S('status',ORD_ST[mode],o?o.s:ORD_ST[mode][out?0:1]))+'</div>'+
      F('Notes',T('notes',o?o.notes:'',out?'Delivery instructions, terms...':'Supplier instructions, terms...'))+
      '<div class="total"><span>Total (incl. 18% GST)<div style="font-size:12px;color:var(--m);font-weight:400;margin-top:2px" id="fSub"></div></span><span id="fTotal">₹0</span></div>';
    var title=o?'Edit '+o.id:(out?'New sales order':'New purchase order');
    openDrawer(title,html,o?'Save changes':'Create order',function(){
      if(!need(['party','date']))return false;
      var ls=readLines().filter(function(l){return l.q>0});
      if(!ls.length){toast('Add at least one item with a quantity');return false}
      var data={p:V('party'),date:V('date'),del:V('del'),pay:V('pay'),s:V('status'),notes:V('notes'),lines:ls,
        i:round2(sum(ls,function(l){return l.q})),a:round2(sum(ls,function(l){return l.q*l.r})*1.18)};
      if(o){var previous=Object.assign({},o,{lines:(o.lines||[]).map(function(line){return Object.assign({},line)})});for(var k in data)o[k]=data[k];syncOrderStock(previous,o,mode);persist('orders',Object.assign({mode:mode},o),o.id);toast(o.id+' updated')}
      else{
        var pre2=out?'SO-':'PO-',mx=0;
        orders[mode].forEach(function(x){var n=parseInt(x.id.slice(3),10);if(n>mx)mx=n});
        data.id=pre2+(mx+1);orders[mode].push(data);syncOrderStock(null,data,mode);persist('orders',Object.assign({mode:mode},data),data.id);
        toast(data.id+' created'+(inRange(data.date,ordRange)?'':' · outside "'+ordRange+'" view'));
      }
      ordMode=mode;renderOrders();renderInv();
    });
    calcTotal();
  }
  $('#drBody').addEventListener('click',function(e){
    var s=e.target.closest('.seg button[data-m]');
    if(s){openOrderForm(s.dataset.m,null,null);return}
    var ct=e.target.closest('.seg button[data-ct]');
    if(ct){$$('.seg button[data-ct]',$('#drBody')).forEach(function(x){x.classList.toggle('active',x===ct)});
      $('#drTitle').textContent=ct.dataset.ct==='vendor'?'Add vendor':'Add customer';return}
    if(e.target.closest('#fAdd')){var d=document.createElement('div');d.innerHTML=itemRow(null,drMode);$('#fItems').insertBefore(d.firstChild,$('#fAdd'));calcTotal();return}
    var rm=e.target.closest('.rm');
    if(rm){if($$('#fItems .ir').length>1){rm.parentNode.remove();calcTotal()}else toast('An order needs at least one item')}
  },{signal:signal});
  $('#drBody').addEventListener('change',function(e){
    if(e.target.classList.contains('ip')){$('.irt',e.target.parentNode).value=rateFor(e.target.value,drMode);calcTotal()}
  },{signal:signal});

  /* ---- product form ---- */
  function openProductForm(p){
    var v=p||{};
    var html=F('Product name',I('n',v.n,'placeholder="e.g. Steel Water Bottle 1L"'))+
      '<div class="g2">'+F('SKU',I('k',v.k||('SKU-'+(6000+products.length))))+F('Category',S('c',CATS,v.c||CATS[0]))+'</div>'+
      '<div class="g2">'+F('Selling price (₹)',I('p',v.p==null?'':inputNumber(v.p),'type="number" min="0" step="0.01" placeholder="0"'))+F('Cost price (₹)',I('cost',v.cost==null?'':inputNumber(v.cost),'type="number" min="0" step="0.01" placeholder="0"'))+'</div>'+
      '<div class="g2">'+F(p?'Stock on hand':'Opening stock',I('st',p?inputNumber(v.st):'','type="number" min="0" step="0.01" placeholder="0"'))+F('Reorder level',I('r',v.r==null?'':inputNumber(v.r),'type="number" min="0" step="0.01" placeholder="0"'))+'</div>'+
      '<div class="g2">'+F('Unit',S('unit',['Piece','Box','Kg','Litre','Pack'],v.unit||'Piece'))+F('GST rate',S('gst',['0%','5%','12%','18%','28%'],v.gst||'18%'))+'</div>'+
      F('Preferred vendor',S('v',vendors.map(function(x){return x.n}),v.v||vendors[0].n))+F('HSN code',I('hsn',v.hsn,'placeholder="e.g. 7323"'))+F('Description',T('desc',v.desc,'Specifications, dimensions...'));
    openDrawer(p?'Edit product':'Add product',html,p?'Save changes':'Add product',function(){
      if(!need(['n','k','p']))return false;
      var d={n:V('n'),k:V('k'),c:V('c'),p:round2(N('p')),cost:round2(N('cost')||Math.round(N('p')*0.62)),st:round2(N('st')),r:round2(N('r')),unit:V('unit'),gst:V('gst'),v:V('v'),hsn:V('hsn'),desc:V('desc')};
      var dup=products.some(function(x){return x!==p&&x.n.toLowerCase()===d.n.toLowerCase()});
      if(dup){$('[name="n"]',$('#drBody')).classList.add('err');toast('A product with this name already exists');return false}
      d.mx=Math.max(p?p.mx:0,d.st,d.r*4,1);
      if(p){for(var k in d)p[k]=d[k];persist('products',p,p.id);toast(d.n+' updated')}else{products.push(d);persist('products',d);toast(d.n+' added to inventory')}
      renderInv();
    });
  }

  /* ---- lead form ---- */
  function openLeadForm(l,stage){
    var v=l||{};
    var html=F('Company',I('n',v.n,'placeholder="Company name"'))+
      '<div class="g2">'+F('Contact person',I('p',v.p,'placeholder="Full name"'))+F('Phone',I('ph',v.ph,'placeholder="+91"'))+'</div>'+
      F('Email',I('em',v.em,'type="email" placeholder="name@company.com"'))+
      '<div class="g2">'+F('Deal value (₹)',I('v',v.v==null?'':inputNumber(v.v),'type="number" min="0" step="0.01" placeholder="0"'))+F('Stage',S('s',SK,v.s||stage||'New'))+'</div>'+
      '<div class="g2">'+F('Industry',I('tg',v.tg,'placeholder="e.g. Retail"'))+F('Source',S('src',['Referral','Website','Cold call','Trade show','LinkedIn'],v.src||'Referral'))+'</div>'+
      '<div class="g2">'+F('Owner',S('own',['Pratham Matkar','Harshada Patil','Unassigned'],v.own||'Pratham Matkar'))+F('Expected close',I('close',v.close||iso(addDays(TODAY,30)),'type="date"'))+'</div>'+
      F('Notes',T('notes',v.notes,'Requirements, next steps...'));
    openDrawer(l?'Edit lead':'New lead',html,l?'Save changes':'Add lead',function(){
      if(!need(['n','p']))return false;
      var d={n:V('n'),p:V('p'),ph:V('ph'),em:V('em'),v:round2(N('v')),s:V('s'),tg:V('tg'),src:V('src'),own:V('own'),close:V('close'),notes:V('notes')};
      if(l){if(d.s==='Lost'&&l.s!=='Lost')l.prev=l.s;for(var k in d)l[k]=d[k];persist('leads',l,l.id);toast(d.n+' updated')}
      else{d.d='Today';leads.push(d);persist('leads',d);toast(d.n+' added to '+d.s)}
      renderLeads();
    });
  }

  /* ---- contact form ---- */
  function openContactForm(c,mode){
    var v=c||{},isC=(mode||conMode)==='customer';
    var html=(c?'':'<div class="fld"><label>Type</label><div class="seg" style="width:100%"><button type="button" style="flex:1" data-ct="customer" class="'+(isC?'active':'')+'">Customer</button><button type="button" style="flex:1" data-ct="vendor" class="'+(isC?'':'active')+'">Vendor</button></div></div>')+
      F('Business name',I('n',v.n,'placeholder="Registered business name"'))+
      '<div class="g2>'+F('Contact person',I('p',v.p,'placeholder="Full name"'))+F('Phone',I('ph',v.ph,'placeholder="+91"'))+'</div>'+
      F('Email',I('e',v.e,'type="email" placeholder="name@company.com"'))+
      '<div class="g2">'+F('GSTIN',I('g',v.g,'placeholder="15-digit GSTIN" maxlength="15"'))+F('Payment terms',S('t',['Advance','Net 15','Net 30','Net 45','Net 60'],v.t||'Net 30'))+'</div>'+
      '<div class="g2">'+F('City',I('c',v.c,'placeholder="City"'))+F('State',S('st',['Maharashtra','Gujarat','Karnataka','Telangana','Tamil Nadu','Delhi'],v.st||'Maharashtra'))+'</div>'+
      (c?F('Status',S('s',['Active','Inactive'],v.s)):'')+
      F('Address',T('addr',v.addr,'Billing address'));
    openDrawer(c?'Edit '+(isC?'customer':'vendor'):(isC?'Add customer':'Add vendor'),html,c?'Save changes':'Save',function(){
      if(!need(['n','c']))return false;
      var d={n:V('n'),p:V('p'),ph:V('ph'),e:V('e'),g:V('g').toUpperCase(),t:V('t'),c:V('c'),st:V('st'),addr:V('addr')};
      if(c){d.s=V('s');for(var k in d)c[k]=d[k];persist(isC?'customers':'vendors',c,c.id);toast(d.n+' updated')}
      else{
        var a=$('.seg button[data-ct].active',$('#drBody')),m=a?a.dataset.ct:'customer';
        d.o=0;d.v=0;d.d=0;d.s='Active';conList(m).push(d);persist(m==='customer'?'customers':'vendors',d);
        conMode=m;conF='All';$$('#conFilter button').forEach(function(x){x.classList.toggle('active',x.dataset.f==='All')});
        conSel=conList(m).length-1;toast(d.n+' added as '+m);
      }
      renderCon();
    });
  }

  /* =============== init =============== */
  renderOv();ovList('products');renderOrders();renderInv();renderLeads();renderCon();renderAnalysis();
  if (client && ownerId) {
    loadOrSeedDashboard(client, ownerId, {customers:customers,vendors:vendors,products:products,orders:orders,leads:leads})
      .then(function(data){
        customers=data.customers;vendors=data.vendors;products=data.products;orders=data.orders;leads=data.leads;
        renderOv();ovList('products');renderOrders();renderInv();renderLeads();renderCon();renderAnalysis();
      })
      .catch(function(error){console.error('Supabase load failed:',error);toast('Could not load dashboard data: '+error.message)});
  }
  document.addEventListener('click',function(e){
    if(!e.target.closest('[data-signout]'))return;
    client.auth.signOut().then(function(){window.location.assign('/login')})
      .catch(function(error){toast('Sign out failed: '+error.message)});
  },{signal:signal});

  return function cleanup() {
    controller.abort();
    clearTimeout(tt);
    clearTimeout(rz);
  };
}
