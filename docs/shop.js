/* BIDAYAH shop: menu, bag, live stock, checkout → WhatsApp → order screen.
   Shared by the home, shop and help pages. The checkout, stock and order steps are the same
   as in the 3D store (store.html), so the Firestore rules and the owner's Orders page work unchanged.
   Needs config.js and products.js loaded first. */
(function(){
const CFG=window.BDY||{},P=window.BDY_PRODUCTS||[],SW=window.BDY_SWATCH||{};
const BRAND=CFG.brand||'BIDAYAH',FREE=CFG.freeOver||1999,DEL=CFG.delivery!=null?CFG.delivery:49;
const $=id=>document.getElementById(id);
const digits=n=>String(n||'').replace(/[^0-9]/g,'');
const WA=digits(CFG.wa);
const num=p=>+String(p.price).replace(/[^0-9]/g,'');
const inr=n=>'₹'+(+n).toLocaleString('en-IN');
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const WA_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>';
const waLink=(t)=>`https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const openWa=t=>{if(!WA)return;const a=document.createElement('a');a.href=waLink(t);a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()};
let tt;const toast=m=>{let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};

/* ---------- brand, contact and links from config.js ---------- */
document.querySelectorAll('[data-brand]').forEach(e=>e.textContent=e.dataset.brand==='spaced'?BRAND.split('').join(' '):BRAND);
document.querySelectorAll('[data-tagline]').forEach(e=>e.textContent=CFG.tagline||'Every look is a beginning');
document.querySelectorAll('[data-wa]').forEach(a=>{if(!WA){a.hidden=true;return}a.href=waLink(a.dataset.wa||`Hi ${BRAND}!`);a.target='_blank';a.rel='noopener'});
document.querySelectorAll('[data-wa-num]').forEach(e=>e.textContent='+'+WA.replace(/^(\d{2})(\d{5})(\d+)$/,'$1 $2 $3'));
document.querySelectorAll('[data-email]').forEach(a=>{if(!CFG.email){a.hidden=true;return}a.href='mailto:'+CFG.email;if(!a.children.length)a.textContent=CFG.email});
document.querySelectorAll('[data-insta]').forEach(a=>{const h=(CFG.instagram||'').replace(/^@/,'');if(!h){(a.closest('li')||a).hidden=true;return}a.href='https://www.instagram.com/'+h+'/';a.target='_blank';a.rel='noopener';if(!a.children.length)a.textContent='@'+h});
document.querySelectorAll('[data-address]').forEach(e=>{if(CFG.address)e.textContent=CFG.address;else(e.closest('[data-address-row]')||e).hidden=true});
document.querySelectorAll('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
document.querySelectorAll('[data-free]').forEach(e=>e.textContent=inr(FREE));

/* ---------- side menu ---------- */
const scrim=$('scrim');
const closeAll=()=>{document.body.classList.remove('menu-open');closeCart();if(window.closeProduct)window.closeProduct()};
document.querySelectorAll('[data-menu]').forEach(b=>b.addEventListener('click',()=>{document.body.classList.add('menu-open');const m=$('menu');m&&m.setAttribute('aria-hidden','false')}));
document.querySelectorAll('[data-menu-x]').forEach(b=>b.addEventListener('click',()=>{document.body.classList.remove('menu-open')}));
scrim&&scrim.addEventListener('click',closeAll);
addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});

/* ---------- cart drawer + order screen markup ---------- */
document.body.insertAdjacentHTML('beforeend',`
<aside class="cart" id="cart" aria-label="Your bag" aria-hidden="true">
  <div class="c-head"><h2>Your bag</h2><span id="cN" class="small"></span><button class="ib" id="cX" aria-label="Close bag"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
  <div class="c-body">
    <div id="cItems"></div>
    <div id="cRest" hidden>
      <div class="tot"><div><span>Subtotal</span><span id="tSub"></span></div><div><span>Delivery</span><span id="tDel"></span></div><div class="g"><span>Total</span><span id="tTot"></span></div></div>
      <p class="free" id="tFree"></p>
      <form class="c-form" id="cForm" novalidate>
        <h3>Delivery details</h3>
        <label>Full name<input id="fN" autocomplete="name" required></label>
        <label>WhatsApp number<input id="fP" type="tel" autocomplete="tel" placeholder="+91 98xxxxxxx" required></label>
        <label>Address<textarea id="fA" autocomplete="street-address" required></textarea></label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label>City<input id="fC" autocomplete="address-level2" required></label><label>PIN code<input id="fZ" inputmode="numeric" autocomplete="postal-code" required></label></div>
        <p class="note" id="cNote" role="status"></p>
        <button class="btn green full" id="cGo" type="submit">${WA_SVG}Order on WhatsApp</button>
        <p class="small" style="text-align:center;margin:0">Your order opens in WhatsApp and we send the payment details there. By ordering you agree to our <a href="help.html#terms">terms</a> and <a href="help.html#returns">return policy</a>.</p>
      </form>
    </div>
  </div>
</aside>
<section class="order" id="order" aria-live="polite" aria-label="Your order">
  <div class="o-card" id="oProc">
    <span class="wm">${esc(BRAND.split('').join(' '))}</span><div class="o-spin"></div><h2>Order received</h2>
    <p id="oMsg" class="omsg"></p>
    <div class="oid" id="oId"></div>
    <div class="steps" id="oSteps"><div><i>1</i>Order received by ${esc(BRAND)}</div><div><i>2</i>Pay + send the screenshot on WhatsApp</div><div><i>3</i>Enter your payment UTR and our code below</div></div>
    <div class="utr">
      <label>Payment UTR / transaction number<input id="oUtr" placeholder="e.g. 412345678901" autocomplete="off" spellcheck="false"></label>
      <label>Code from ${esc(BRAND)}<input id="oCode" inputmode="numeric" maxlength="4" placeholder="4-digit code" autocomplete="one-time-code"></label>
      <p class="note" id="oNote" role="status"></p>
      <button class="btn full" id="oGo">Place my order</button>
    </div>
    <button class="btn green full" id="oWa">${WA_SVG}Open WhatsApp again</button>
    <button class="btn line full" id="oBack">Keep browsing</button>
  </div>
  <div class="o-card" id="oDone" hidden>
    <span class="wm">${esc(BRAND.split('').join(' '))}</span><div class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h2>Order placed!</h2>
    <p>Thank you. Your payment is confirmed and your order is being packed.</p>
    <div class="trk"><span id="oTrkNote">Your <b>tracking ID</b> comes to you on WhatsApp once your order ships.</span><span id="oShip" hidden>Shipped! Your shipping ID: <b id="oShipId"></b></span></div>
    <div class="oid" id="oId2"></div>
    <div class="steps" id="oSum"></div>
    <button class="btn full" id="oDoneB">Back to the store</button>
  </div>
</section>`);

/* ---------- cart ---------- */
let cart=load('bdy_cart',[]).filter(i=>P.some(p=>p.k===i.k));
const listeners=[];
function saveCart(){store('bdy_cart',cart);const n=cart.reduce((a,i)=>a+i.q,0);document.querySelectorAll('[data-bag-n]').forEach(e=>e.textContent=n||'')}
saveCart();
addEventListener('storage',e=>{if(e.key==='bdy_cart'){cart=load('bdy_cart',[]).filter(i=>P.some(p=>p.k===i.k));saveCart();if(document.body.classList.contains('cart-open'))renderCart()}});

/* ---------- live stock (set in the STORE REPORT dashboard) ---------- */
let STOCK={},STOCK_OK=false;
const have=(k,s)=>{const st=STOCK[k];return st?Math.max(0,+st[s]||0):0};
const left=(k,s)=>{const inBag=cart.filter(i=>i.k===k&&i.s===s).reduce((a,i)=>a+i.q,0);return Math.max(0,have(k,s)-inBag)};
const totalOf=p=>p.sizes.reduce((a,z)=>a+have(p.k,z),0);
let FB=null,FBP=null;
async function fb(){if(FB)return FB;if(!CFG.firebase||!CFG.firebase.apiKey)throw new Error('Ordering opens very soon. Please try again later.');
  return FBP||(FBP=(async()=>{const m=await import('./fb.js');const app=m.initializeApp(CFG.firebase);const db=m.getFirestore(app);if(CFG.emulator)m.connectFirestoreEmulator(db,'127.0.0.1',8085);FB={m,db};return FB})().catch(e=>{FBP=null;throw e}))}
let stockP=null,stockUnsub=null;
function takeStock(snap){const n={};snap.forEach(d=>{const st=d.data().stock;if(st&&typeof st==='object')n[d.id]=st});STOCK=n;STOCK_OK=true;listeners.forEach(f=>{try{f()}catch(e){}})}
function loadStock(){if(stockP)return stockP;return stockP=(async()=>{try{const {m,db}=await fb();takeStock(await m.getDocs(m.collection(db,'products')));
    if(!stockUnsub)stockUnsub=m.onSnapshot(m.collection(db,'products'),takeStock,()=>{stockUnsub=null})}
  catch(e){stockP=null;setTimeout(loadStock,5000)}})()}
// start reading stock once the page is idle, so the first paint stays fast
(window.requestIdleCallback||(f=>setTimeout(f,900)))(()=>loadStock());

function stockState(p,size){if(!STOCK_OK)return{t:'Checking stock…',c:'wait'};const n=totalOf(p);
  if(!n)return{t:'Out of stock',c:'out'};if(size){const ns=have(p.k,size);if(ns<=0)return{t:`Size ${size} is out of stock`,c:'out'};if(ns<5)return{t:`Only ${ns} left in size ${size}`,c:'fast'}}
  else if(n<5)return{t:`Only ${n} left`,c:'fast'};return{t:'In stock',c:''}}

function addToCart(k,size,q=1){const p=P.find(p=>p.k===k);if(!p)return false;const n=left(k,size);
  if(n<=0){toast(STOCK_OK?`Sorry, size ${size} is out of stock`:'Checking stock, one moment…');if(!STOCK_OK)loadStock();return false}
  if(q>n){toast(`Only ${n} more left in size ${size}`);q=n}
  const f=cart.find(i=>i.k===k&&i.s===size);if(f)f.q=Math.min(9,f.q+q);else cart.push({k,s:size,q});saveCart();toast(`${p.name} · ${size} added to bag`);return true}
const totals=()=>{const sub=cart.reduce((a,i)=>a+num(P.find(p=>p.k===i.k))*i.q,0);const del=sub>=FREE||!sub?0:DEL;return{sub,del,tot:sub+del}};
function renderCart(){const n=cart.reduce((a,i)=>a+i.q,0);$('cN').textContent=n?n+' item'+(n>1?'s':''):'';
  if(!cart.length){$('cItems').innerHTML=`<div class="c-empty">Your bag is empty.<br><br><a class="btn" href="shop.html">Shop the collection</a></div>`;$('cRest').hidden=true;return}
  $('cRest').hidden=false;
  $('cItems').innerHTML=cart.map((i,x)=>{const p=P.find(p=>p.k===i.k);return`<div class="ci" data-x="${x}"><img src="g/${p.k}_v0.webp" alt=""><div><b>${esc(p.name)}</b><div class="m">Size ${esc(i.s)} · ${esc(p.col)}</div><div class="q"><button data-d="-1" aria-label="One less">−</button><span>${i.q}</span><button data-d="1" aria-label="One more">+</button></div><button class="rm" data-rm>Remove</button></div><div class="pr">${inr(num(p)*i.q)}</div></div>`}).join('');
  const t=totals();$('tSub').textContent=inr(t.sub);$('tDel').textContent=t.del?inr(t.del):'Free';$('tTot').textContent=inr(t.tot);
  $('tFree').textContent=t.del?`Add ${inr(FREE-t.sub)} more for free delivery`:'You get free delivery';}
function openCart(){document.body.classList.remove('menu-open');if(window.closeProduct)window.closeProduct();renderCart();document.body.classList.add('cart-open');$('cart').setAttribute('aria-hidden','false')}
function closeCart(){document.body.classList.remove('cart-open');const c=$('cart');c&&c.setAttribute('aria-hidden','true')}
document.querySelectorAll('[data-bag]').forEach(b=>b.addEventListener('click',openCart));
$('cX').addEventListener('click',closeCart);
$('cItems').addEventListener('click',e=>{const r=e.target.closest('.ci');if(!r)return;const i=cart[+r.dataset.x];const d=e.target.closest('[data-d]');
  if(d){if(+d.dataset.d>0&&left(i.k,i.s)<=0){toast(`No more left in size ${i.s}`);return}i.q=Math.max(1,Math.min(9,i.q+ +d.dataset.d))}else if(e.target.closest('[data-rm]')){cart.splice(+r.dataset.x,1)}else return;saveCart();renderCart()});
{const d=load('bdy_me',{});['fN','fP','fA','fC','fZ'].forEach(k=>{if(d[k])$(k).value=d[k]})}

/* ---------- checkout: same steps as the 3D store ---------- */
const dstr=t=>new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
function orderText(o){return `Hi ${BRAND}! I'd like to order 🛍️\n\nOrder ID: ${o.id}\nDate: ${dstr(o.at)}\n\n`+o.items.map(i=>`• ${i.name} · Size ${i.s} × ${i.q} = ${inr(i.price*i.q)}`).join('\n')+`\n\nSubtotal: ${inr(o.sub)}\nDelivery: ${o.del?inr(o.del):'Free'}\nTotal: ${inr(o.tot)}\n\nName: ${o.name}\nWhatsApp: ${o.phone}\nAddress: ${o.addr}, ${o.city} - ${o.pin}\n\nPlease send the payment details.`}
let order=load('bdy_order',null);if(order&&!order.doc){order=null;try{localStorage.removeItem('bdy_order')}catch(e){}}
const rid=n=>{const a='abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';crypto.getRandomValues(new Uint32Array(n)).forEach(v=>s+=a[v%a.length]);return s};
const newId=()=>'BDY-'+rid(6).toUpperCase().replace(/[^A-Z0-9]/g,'X');
const nice=e=>{const c=e&&e.code||'';return c.includes('permission')?'Your order could not be saved. Please refresh the page and try again.':c.includes('unavailable')||c.includes('network')?'No internet connection. Check it and try again.':e&&e.message||'Something went wrong. Please try again.'};
$('cForm').addEventListener('submit',async e=>{e.preventDefault();const v=k=>$(k).value.trim();
  if(!cart.length){$('cNote').textContent='Your bag is empty.';return}
  if(!v('fN')||digits(v('fP')).length<8||!v('fA')||!v('fC')||!/^[0-9A-Za-z -]{3,10}$/.test(v('fZ'))){$('cNote').textContent='Please fill in your name, WhatsApp number, address, city and PIN code.';return}
  if(!WA){$('cNote').textContent='Ordering opens very soon.';return}
  const btn=$('cGo');if(btn.disabled)return;btn.disabled=true;$('cNote').textContent='Sending your order…';
  store('bdy_me',Object.assign(load('bdy_me',{}),{fN:v('fN'),fP:v('fP'),fA:v('fA'),fC:v('fC'),fZ:v('fZ')}));
  try{const {m,db}=await fb();const t=totals(),key=rid(24),id=newId();
    const items=cart.map(i=>{const p=P.find(p=>p.k===i.k);return{k:i.k,name:p.name,s:i.s,q:i.q,price:num(p)}});
    const data={orderId:id,at:m.serverTimestamp(),status:'new',items,sub:t.sub,del:t.del,tot:t.tot,name:v('fN').slice(0,80),phone:v('fP').slice(0,24),addr:v('fA').slice(0,300),city:v('fC').slice(0,60),pin:v('fZ').slice(0,10),utr:'',ship:''};
    await loadStock();
    for(let tries=0;;tries++){try{await m.runTransaction(db,async tx=>{
      const ks=[...new Set(items.map(i=>i.k))],snaps={};
      for(const k of ks)snaps[k]=await tx.get(m.doc(db,'products',k));
      const mv={},ups=[];
      for(const k of ks){const sn=snaps[k];const st=sn.exists()&&sn.data().stock;if(!st||typeof st!=='object'){const e=new Error(`${P.find(p=>p.k===k).name} is out of stock. Please remove it from your bag.`);e.code='stock';throw e}
        const ns={...st};
        for(const i of items.filter(i=>i.k===k)){const h=+ns[i.s]||0;if(h<i.q){const pn=P.find(p=>p.k===k).name;const e=new Error(h?`Only ${h} left of ${pn} in size ${i.s}. Please change your bag.`:`${pn} in size ${i.s} just sold out. Please remove it from your bag.`);e.code='stock';throw e}
          ns[i.s]=h-i.q;mv[k+'_'+i.s]=(mv[k+'_'+i.s]||0)+i.q}
        ups.push([k,ns])}
      tx.set(m.doc(db,'orders',key),Object.keys(mv).length?{...data,mv}:data);
      for(const [k,ns] of ups)tx.update(m.doc(db,'products',k),{stock:ns,lastOrder:key});
      ups.forEach(([k,ns])=>STOCK[k]=ns)});break}
      catch(e){if(tries>=2||!String(e&&e.code).includes('permission'))throw e;await new Promise(r=>setTimeout(r,400))}}
    order={doc:key,id,at:Date.now(),status:'new',items,...t,name:data.name,phone:data.phone,addr:data.addr,city:data.city,pin:data.pin,utr:'',ship:''};store('bdy_order',order);
    $('cNote').textContent='';cart=[];saveCart();closeCart();showOrder();openWa(orderText(order))}
  catch(err){$('cNote').textContent=nice(err)}
  finally{btn.disabled=false}});

/* ---------- order screen ---------- */
let unsub=null;
function setSteps(st){const s=document.querySelectorAll('#oSteps>div');const lvl={new:1,ok:2}[st]??3;s.forEach((d,i)=>{d.className=i<lvl?'ok':i===lvl?'now':'';d.querySelector('i').textContent=i<lvl?'✓':i+1});
  $('oMsg').textContent=st==='ok'?'Payment confirmed ✓ Enter your UTR and the 4-digit code we sent you on WhatsApp.':'Pay using the details we send you on WhatsApp and share the screenshot there. Once we confirm, we send you a 4-digit code.';
  $('oMsg').classList.toggle('good',st==='ok')}
async function listen(){if(!order||unsub||order.status==='shipped')return;try{const {m,db}=await fb();
  unsub=m.onSnapshot(m.doc(db,'orders',order.doc),s=>{if(!s.exists())return;const d=s.data();if(d.status===order.status&&d.utr===order.utr&&d.ship===order.ship)return;
    order.status=d.status;order.utr=d.utr||'';order.ship=d.ship||'';store('bdy_order',order);if(document.body.classList.contains('order-open'))showOrder()},()=>{unsub=null})}catch(e){}}
function showOrder(){if(!order)return;document.body.classList.add('order-open');
  const done=order.status==='paid'||order.status==='shipped';$('oProc').hidden=done;$('oDone').hidden=!done;$('oId').textContent='Order ID · '+order.id;$('oId2').textContent='Order ID · '+order.id;
  if(!done)setSteps(order.status);
  if(done){$('oSum').innerHTML=order.items.map(i=>`<div><i>${i.q}</i>${esc(i.name)} · ${esc(i.s)}</div>`).join('')+`<div style="justify-content:space-between;font-weight:700"><span>Total</span><span>${inr(order.tot)}</span></div><div style="justify-content:space-between;color:#666"><span>Payment UTR</span><span>${esc(order.utr)}</span></div>`;
    $('oShip').hidden=!(order.status==='shipped'&&order.ship);$('oShipId').textContent=order.ship||'';$('oTrkNote').hidden=order.status==='shipped'}
  listen()}
$('oWa').addEventListener('click',()=>{if(order)openWa(orderText(order))});
$('oGo').addEventListener('click',async()=>{if(!order)return;const utr=$('oUtr').value.replace(/\s/g,'').toUpperCase(),c=$('oCode').value.replace(/\s/g,'');
  if(!/^[A-Z0-9]{6,22}$/.test(utr)){$('oNote').textContent='Enter the UTR / transaction number from your payment app (6 to 22 letters or numbers).';$('oUtr').focus();return}
  if(!/^\d{4}$/.test(c)){$('oNote').textContent=`Enter the 4-digit code ${BRAND} sent you on WhatsApp.`;$('oCode').focus();return}
  if(order.status==='new'){$('oNote').textContent='We haven’t confirmed your payment yet. Please wait for our WhatsApp message with your code.';return}
  $('oGo').disabled=true;$('oNote').textContent='Checking…';
  try{const {m,db}=await fb();await m.updateDoc(m.doc(db,'orders',order.doc),{status:'paid',utr,paidAt:m.serverTimestamp(),codeTry:c});
    order.status='paid';order.utr=utr;store('bdy_order',order);$('oNote').textContent='';showOrder();
    openWa(`Payment done ✅\n\nOrder ID: ${order.id}\nUTR: ${utr}\nName: ${order.name}\nTotal: ${inr(order.tot)}`)}
  catch(err){$('oNote').textContent=(err&&err.code||'').includes('permission')?`That code does not match. Use the 4-digit code ${BRAND} sent you on WhatsApp.`:nice(err)}
  finally{$('oGo').disabled=false}});
$('oBack').addEventListener('click',()=>{document.body.classList.remove('order-open');try{sessionStorage.setItem('bdy_o_hide',order&&order.doc||'')}catch(e){}});
$('oDoneB').addEventListener('click',()=>{document.body.classList.remove('order-open');if(order&&order.status==='shipped'){try{localStorage.removeItem('bdy_order')}catch(e){}if(unsub)unsub();unsub=null;order=null}});
const oHidden=()=>{try{return sessionStorage.getItem('bdy_o_hide')===(order&&order.doc)}catch(e){return false}};
// back from WhatsApp: show the order screen again, unless the customer chose "Keep browsing"
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&order&&(order.status==='new'||order.status==='ok')&&!oHidden()&&!document.body.classList.contains('order-open'))showOrder()});
// an order in progress gets a small link in the menu instead of popping up on every page
document.querySelectorAll('[data-my-order]').forEach(a=>{if(order&&order.status!=='shipped'){a.hidden=false;a.addEventListener('click',e=>{e.preventDefault();document.body.classList.remove('menu-open');showOrder()})}});

/* ---------- product cards used on home and shop ---------- */
function badge(p){if(!STOCK_OK)return'';const n=totalOf(p);if(!n)return'<span class="tag out">Sold out</span>';if(n<5)return`<span class="tag fast">Only ${n} left</span>`;return''}
function card(p){const n=STOCK_OK?totalOf(p):1;return `<a class="pc${n?'':' sold'}" href="shop.html#p=${p.k}" data-k="${p.k}"><div class="ph"><img class="a" src="g/${p.k}_v0.webp" alt="${esc(p.name)}" loading="lazy" decoding="async"><img class="b" src="g/${p.k}_v4.webp" alt="" loading="lazy" decoding="async">${badge(p)}</div><div class="nm">${esc(p.name)}</div><div class="pr">${esc(p.price)}</div><div class="sw">${(SW[p.k]||[]).map(c=>`<i style="background:${c}"></i>`).join('')}</div></a>`}


/* ---------- premium motion: reveal on scroll + gentle parallax ---------- */
(function(){
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SEL='.sec-h,.cat,.pc,.feature,.trust>div,.join,.help-b>*,.pd-info>*,.sec .wrap>h2,.sec .wrap>p,.ft .cols>div';
  const io=RM||!('IntersectionObserver' in window)?null:new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});
  function tag(root){if(!io)return;(root.querySelectorAll?root:document).querySelectorAll(SEL).forEach(el=>{if(el.classList.contains('rv'))return;
    const sib=el.parentElement?[...el.parentElement.children].filter(c=>c.matches(SEL)):[];const i=Math.max(0,sib.indexOf(el));
    el.style.setProperty('--d',(Math.min(i,6)*0.08)+'s');el.classList.add('rv');io.observe(el)})}
  tag(document);
  if(io)new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches&&n.matches(SEL))tag(n.parentElement||document);else tag(n)}}))).observe(document.body,{childList:true,subtree:true});
  const hd=document.querySelector('.hd'),hero=document.querySelector('.hero'),fim=document.querySelector('.feature .im img');
  let tick=false;
  function frame(){tick=false;const y=scrollY;if(hd)hd.classList.toggle('up',y>8);
    if(RM)return;
    if(hero){const h=hero.offsetHeight||1;if(y<h*1.2){hero.style.setProperty('--py',(y*.35)+'px');hero.style.setProperty('--ty',(y*-.12)+'px');hero.style.setProperty('--to',Math.max(0,1-y/(h*.75)).toFixed(3))}}
    if(fim){const r=fim.parentElement.getBoundingClientRect(),vh=innerHeight;if(r.bottom>0&&r.top<vh){const p=(r.top+r.height/2-vh/2)/vh;fim.style.setProperty('--fy',(p*-40).toFixed(1)+'px')}}}
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});frame();
})();

window.Shop={P,CFG,BRAND,WA,FREE,DEL,inr,num,esc,toast,openWa,waLink,addToCart,openCart,have,left,totalOf,stockState,card,fb,
  get stockOk(){return STOCK_OK},onStock(f){listeners.push(f);if(STOCK_OK)f()}};
})();
