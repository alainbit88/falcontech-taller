// FALCONTECH Taller v0.2.2 — app local (sin servidor). Datos en IndexedDB de cada equipo.
'use strict';
const MONEDAS = {CUP:'Efectivo CUP', TRANSF:'Transferencia', USD:'USD', EUR:'EUR'};
const $ = s => document.querySelector(s);
const fmt = n => { const r=Math.round(n*100)/100, neg=r<0, [e,d]=Math.abs(r).toFixed(2).split('.'); return (neg?'−':'')+e.replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(d!=='00'?','+d:''); };
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const hoyISO = () => { const d=new Date(); d.setMinutes(d.getMinutes()-d.getTimezoneOffset()); return d.toISOString().slice(0,10); };
const toast = t => { const e=$('#toast'); e.textContent=t; e.style.display='block'; clearTimeout(e._t); e._t=setTimeout(()=>e.style.display='none',1800); };

// ---------- almacenamiento ----------
const DB = {
  db:null,
  open(){ return new Promise((ok,ko)=>{ const r=indexedDB.open('falcontech',1);
    r.onupgradeneeded=()=>{ const d=r.result; d.createObjectStore('kv'); d.createObjectStore('dias',{keyPath:'id'}); };
    r.onsuccess=()=>{ this.db=r.result; ok(); }; r.onerror=()=>ko(r.error); }); },
  tx(st,mode,fn){ return new Promise((ok,ko)=>{ const t=this.db.transaction(st,mode); const s=t.objectStore(st); const r=fn(s); t.oncomplete=()=>ok(r&&r.result); t.onerror=()=>ko(t.error); }); },
  get(k){ return this.tx('kv','readonly',s=>s.get(k)); },
  set(k,v){ return this.tx('kv','readwrite',s=>s.put(v,k)); },
  dia(id){ return this.tx('dias','readonly',s=>s.get(id)); },
  guardarDia(d){ return this.tx('dias','readwrite',s=>s.put(d)); },
  borrarDia(id){ return this.tx('dias','readwrite',s=>s.delete(id)); },
  dias(){ return this.tx('dias','readonly',s=>s.getAll()); },
};

let S = {cfg:null, cat:[], gcat:[], tab:'hoy', diaAbierto:null};
const TASAS_DEF = {USD:950, EUR:1000};
const REP_DEF = {trabajadores:['Alain','Daniel'], pct:30, renta:1000, fondo:1000, minimo:3000, multiplo:1000};
const GCAT_DEF = [['Mica antiespía',1500],['Mica transparente',1000],['Cable (Lightning, C o V8)',500],['Adaptador OTG',300],['Forro',1000],['iCloud',2000]];

async function iniciar(){
  await DB.open();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  S.cfg = await DB.get('cfg');
  if (!S.cfg){ S.cfg={equipoId:uid(), equipo:'', tasas:{...TASAS_DEF}, socios:[], reparto:{...REP_DEF}}; await DB.set('cfg',S.cfg); }
  S.cat = await DB.get('catalogo');
  if (!S.cat){ S.cat=[]; for (const g of CATALOGO_INICIAL) for (const it of g.items) S.cat.push({id:uid(),cat:g.cat,nombre:it[0],precio:it[3]?it[4]:it[1],moneda:it[3]||'CUP',costo:it[2]}); await DB.set('catalogo',S.cat); }
  if (!S.cfg.reparto){ S.cfg.reparto={...REP_DEF}; await DB.set('cfg',S.cfg); }
  if (!S.cfg.tasas || !S.cfg.tasas.USD || !S.cfg.tasas.EUR){ S.cfg.tasas={USD:(S.cfg.tasas&&S.cfg.tasas.USD)||TASAS_DEF.USD, EUR:(S.cfg.tasas&&S.cfg.tasas.EUR)||TASAS_DEF.EUR}; await DB.set('cfg',S.cfg); }
  S.gcat = await DB.get('gastos_cat');
  if (!S.gcat){ S.gcat=GCAT_DEF.map(g=>({id:uid(),nombre:g[0],monto:g[1],moneda:'CUP',efectivo:false})); await DB.set('gastos_cat',S.gcat); }
  await cargarAbierto();
  document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{ S.tab=b.dataset.tab; document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b)); pintar(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
  pintar();
}
async function cargarAbierto(){ const ds=await DB.dias(); S.diaAbierto = ds.find(d=>d.estado==='abierto' && d.equipoId===S.cfg.equipoId) || null; }

// ---------- cálculos ----------
// Tasas del día: las guardadas al cerrarlo; si está abierto, las de Ajustes.
const tasasDe = dia => (dia && dia.estado==='cerrado' && dia.tasas) ? dia.tasas : S.cfg.tasas;
const normNom = s => (s||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\s+/g,' ').trim();
function aCUP(monto, moneda, T=S.cfg.tasas){ if (moneda==='USD') return monto*(T.USD||0); if (moneda==='EUR') return monto*(T.EUR||0); return monto; }
function resumen(dia){
  const T=tasasDe(dia), enCUP=o=>o.CUP+o.TRANSF+aCUP(o.USD,'USD',T)+aCUP(o.EUR,'EUR',T);
  const z=()=>({CUP:0,TRANSF:0,USD:0,EUR:0});
  const r={porMoneda:z(), costos:z(), gastos:z(), gastosEf:z(), ventas:0, piezas:0, prod:{}};
  for (const v of dia.ventas){ const t=v.precio*v.cant; r.porMoneda[v.moneda]+=t; r.costos[v.monedaCosto||'CUP']+=(v.costo||0)*v.cant; r.ventas++; r.piezas+=v.cant;
    const p=r.prod[v.nombre]||(r.prod[v.nombre]={cant:0,total:0}); p.cant+=v.cant; p.total+=aCUP(t,v.moneda,T); }
  for (const g of (dia.gastos||[])){ r.gastos[g.moneda]+=g.monto; if (g.efectivo) r.gastosEf[g.moneda]+=g.monto; }
  // Ganancia del día en CUP: todo lo vendido (USD y EUR convertidos con la tasa) − piezas − gastos (también convertidos).
  r.tasas={USD:T.USD||0, EUR:T.EUR||0};
  r.costosTot=enCUP(r.costos); r.gastosTot=enCUP(r.gastos);
  r.gananciaCUP = enCUP(r.porMoneda) - r.costosTot - r.gastosTot;
  return r;
}
// Reparto: renta siempre; fondo solo si a cada trabajador le tocan al menos R.minimo; aguinaldo deja la base en múltiplo de R.multiplo (solo cuando hay fondo).
function calcReparto(r, quien, R, man={}){
  const tr = quien==='ambos' ? R.trabajadores.slice(0,2) : [quien];
  const n=tr.length, G=r.gananciaCUP, mod=x=>R.multiplo>0?((x%R.multiplo)+R.multiplo)%R.multiplo:0;
  const renta = man.renta ?? R.renta;
  let fondo = man.fondo ?? R.fondo, ag = fondo>0 ? mod(G-renta-fondo) : 0, base = G-renta-fondo-ag;
  if (man.fondo==null && Math.max(0,base)*R.pct/100/n < R.minimo){ fondo=0; ag=0; base=G-renta; }
  const cada = Math.round(Math.max(0,base)*R.pct/100/n);
  return {quien, renta, fondo, aguinaldo:ag, base, pct:R.pct, pagos:tr.map(t=>({nombre:t, toca:cada, cup:cada, usd:0, eur:0}))};
}
// Pago en USD cuando el CUP del día no alcanza. Mínimo de USD en múltiplos de 5.
// Ambos: la misma cantidad a cada uno, salvo que con 5 USD en total baste: entonces se pregunta quién los coge (elegido).
function pagoUSD(r,c,tasa,elegido){
  const toca=c.pagos.reduce((a,p)=>a+p.toca,0);
  const disp=Math.max(0, r.porMoneda.CUP - r.costos.CUP - r.gastosEf.CUP - c.renta - c.fondo - c.aguinaldo);
  const usdDisp=Math.max(0, r.porMoneda.USD - r.costos.USD - r.gastosEf.USD);
  const falta=toca-disp, info={falta, disp, usdDisp, pregunta:false, aviso:''};
  for (const p of c.pagos){ p.cup=p.toca; p.usd=0; p.eur=0; }
  if (falta<=0) return info;
  if (!(tasa>0)){ info.aviso=`El efectivo CUP no alcanza (faltan ${fmt(falta)} CUP) y no hay tasa del USD en Ajustes.`; return info; }
  const m5=x=>Math.ceil(x/5)*5, n=c.pagos.length;
  let usd = n===1 ? [m5(falta/tasa)] : (5*tasa>=falta ? null : Array(n).fill(m5(falta/tasa/n)));
  if (!usd){ info.pregunta=true; const i=c.pagos.findIndex(p=>p.nombre===elegido); if (i<0) return info; usd=c.pagos.map((p,j)=>j===i?5:0); }
  const total=usd.reduce((a,b)=>a+b,0);
  if (total>usdDisp){
    // No pasar de los USD que hay: lo máximo posible siguiendo la misma regla.
    usd = n===1 ? [Math.floor(usdDisp/5)*5] : (info.pregunta ? usd.map(u=>u&&usdDisp>=5?5:0) : Array(n).fill(Math.floor(usdDisp/n/5)*5));
    const pag=usd.reduce((a,b)=>a+b,0);
    info.aviso=`Hacen falta ${fmt(total)} USD para completar el pago y en efectivo hay ${fmt(usdDisp)} USD. Faltan ${fmt(Math.max(0,falta-pag*tasa))} CUP: revisa los pagos.`; }
  c.pagos.forEach((p,j)=>{ p.usd=usd[j]; p.cup=p.toca-usd[j]*tasa; });
  return info;
}
function quedaEfectivo(r,c){
  const pag=k=>c.pagos.reduce((a,p)=>a+(p[k]||0),0);
  return { CUP: r.porMoneda.CUP - r.costos.CUP - r.gastosEf.CUP - c.renta - c.fondo - c.aguinaldo - pag('cup'),
           USD: r.porMoneda.USD - r.costos.USD - r.gastosEf.USD - pag('usd'),
           EUR: r.porMoneda.EUR - r.costos.EUR - r.gastosEf.EUR - pag('eur') };
}
const montos = p => { const a=[p.cup>0?fmt(p.cup)+' CUP':'', p.usd?fmt(p.usd)+' USD':'', p.eur?fmt(p.eur)+' EUR':''].filter(Boolean).join(' + ') || (p.cup<0?'':'0');
  return p.cup<0 ? a+` · devuelve ${fmt(-p.cup)} CUP` : a; };
function tablaTotales(r){
  return `<div class="tot">
   <div><small>Efectivo CUP</small><b>${fmt(r.porMoneda.CUP)}</b></div>
   <div><small>Transferencia</small><b>${fmt(r.porMoneda.TRANSF)}</b></div>
   <div><small>USD</small><b>${fmt(r.porMoneda.USD)}</b></div>
   <div><small>EUR</small><b>${fmt(r.porMoneda.EUR)}</b></div>
   <div><small>Costo de piezas (en CUP)</small><b>${fmt(r.costosTot)}</b></div>
   <div><small>Gastos (en CUP)</small><b>${fmt(r.gastosTot)}</b></div>
   <div><small>Ganancia (CUP)</small><b style="color:var(--ok)">${fmt(r.gananciaCUP)}</b></div>
  </div>${r.tasas?`<p class="mu">USD y EUR convertidos a CUP: 1 USD = ${fmt(r.tasas.USD)} · 1 EUR = ${fmt(r.tasas.EUR)}</p>`:''}`;
}
function tablaCierre(c,q,titulo){
  const t = titulo || (c.quien==='ambos' ? 'Trabajaron ambos' : 'Trabajó '+c.quien);
  return `<h3>Reparto · ${esc(t)}</h3><table>
   <tr><td>Renta</td><td class="n">${fmt(c.renta)} CUP</td></tr>
   <tr><td>Fondo</td><td class="n">${fmt(c.fondo)} CUP</td></tr>
   <tr><td>Aguinaldo</td><td class="n">${fmt(c.aguinaldo)} CUP</td></tr>
   ${c.base!=null?`<tr><td class="mu">Base para el ${c.pct} %</td><td class="n mu">${fmt(c.base)} CUP</td></tr>`:''}
   ${c.pagos.map(p=>`<tr><td><b>${esc(p.nombre)}</b></td><td class="n"><b>${montos(p)}</b></td></tr>`).join('')}
  </table>
  <h3>Quedó en efectivo</h3><div class="tot"><div><small>CUP</small><b>${fmt(q.CUP)}</b></div><div><small>USD</small><b>${fmt(q.USD)}</b></div><div><small>EUR</small><b>${fmt(q.EUR)}</b></div></div>`;
}

// ---------- vistas ----------
function pintar(){ $('#dev').textContent = S.cfg.equipo ? 'Equipo: '+S.cfg.equipo : 'Equipo sin nombre'; ({hoy:vHoy,historial:vHistorial,reportes:vReportes,catalogo:vCatalogo,ajustes:vAjustes})[S.tab](); }

function vHoy(){
  const m=$('#main');
  if (!S.cfg.equipo){ m.innerHTML=`<div class="card"><h2>Nombre de este equipo</h2><p class="mu">Ej.: "PC taller" o "Teléfono Alain". Sirve para saber dónde se abrió cada día.</p><input id="eq" placeholder="PC taller"><br><br><button class="btn" id="g">Guardar</button></div>`;
    $('#g').onclick=async()=>{ const v=$('#eq').value.trim(); if(!v) return; S.cfg.equipo=v; await DB.set('cfg',S.cfg); pintar(); }; return; }
  const d=S.diaAbierto;
  if (!d){ m.innerHTML=`<div class="card"><h2>No hay día abierto en este equipo</h2><p class="mu">El día se cierra en el mismo equipo donde se abre.</p><label>Fecha</label><input type="date" id="f" value="${hoyISO()}"><br><br><button class="btn" id="ab">Abrir día</button></div>`;
    $('#ab').onclick=async()=>{ const f=$('#f').value; const id=f+'_'+S.cfg.equipoId; if (await DB.dia(id)) return alert('Ese día ya existe en este equipo.');
      S.diaAbierto={id,fecha:f,equipo:S.cfg.equipo,equipoId:S.cfg.equipoId,estado:'abierto',abierto:new Date().toISOString(),ventas:[],gastos:[]}; await DB.guardarDia(S.diaAbierto); toast('Día abierto'); pintar(); }; return; }
  const r=resumen(d);
  const cats=[...new Set(S.cat.map(c=>c.cat))];
  m.innerHTML=`
  <div class="card"><div class="row"><h2 style="flex:3">Día ${esc(d.fecha)} <span class="pill open">abierto</span></h2><button class="btn or" id="cerrar" style="flex:1">Cerrar día</button></div></div>
  <div class="card"><h2>Nueva venta</h2>
   <input id="bus" placeholder="Buscar producto o servicio…" autocomplete="off">
   <div class="chips" id="cats">${cats.map(c=>`<button data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
   <div class="list" id="res"></div>
   <div id="form" style="display:none">
    <label>Producto o servicio</label><input id="nom">
    <div class="row"><div><label>Cantidad</label><input id="cant" type="number" min="1" value="1"></div><div><label>Precio unitario</label><input id="pre" type="number" min="0"></div><div><label>Pago</label><select id="mon">${Object.entries(MONEDAS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div></div>
    <div class="row"><div><label>Costo de pieza (unidad)</label><input id="cos" type="number" min="0" value="0"></div><div><label>Moneda del costo</label><select id="mcos">${Object.entries(MONEDAS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div><div><label>Cliente</label><select id="cli"><option>hombre</option><option>mujer</option><option value="">—</option></select></div></div>
    <label>Nota (modelo, cliente…)</label><input id="nota">
    <div id="acat" style="display:none"><label style="display:flex;gap:8px;align-items:center;font-size:14px;margin-top:10px"><input type="checkbox" id="acchk" style="width:auto"> Agregar al catálogo</label>
     <div class="row" id="acrow"><div><label>Categoría</label><select id="acsel">${cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}${cats.includes('Otros')?'':'<option value="Otros">Otros</option>'}<option value="__nueva">+ Nueva categoría…</option></select></div><div id="acnuevaw" style="display:none"><label>Nueva categoría</label><input id="acnueva" placeholder="Nombre de la categoría"></div></div>
     <p class="mu">Solo sale si el nombre no está en el catálogo. Un producto que ya existe nunca se cambia desde aquí.</p></div>
    <br><div class="row"><button class="btn" id="add">Agregar venta</button><button class="btn sec" id="can">Cancelar</button></div>
   </div>
  </div>
  <div class="card"><h2>Gastos del día</h2>
   <div class="chips" id="gchips">${S.gcat.map(g=>`<button data-g="${g.id}">${esc(g.nombre)} · ${fmt(g.monto)}${g.moneda==='CUP'?'':' '+g.moneda}</button>`).join('')}</div>
   <div class="row"><input id="gdes" placeholder="Descripción" style="flex:3"><div><input id="gcan" type="number" min="1" value="1" title="Cantidad"></div><input id="gmon" type="number" placeholder="Monto por unidad"><select id="gmo">${Object.entries(MONEDAS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div>
   <label style="display:flex;gap:8px;align-items:center;font-size:14px"><input type="checkbox" id="gef" style="width:auto"> Sale del efectivo de hoy</label>
   <button class="btn sec" id="gadd">Agregar gasto</button>
   <p class="mu">Renta, fondo y aguinaldo se calculan solos al cerrar el día.</p></div>
  <div class="card"><h2>Totales</h2>${tablaTotales(r)}${(()=>{ const c=calcReparto(r,'ambos',S.cfg.reparto), i=pagoUSD(r,c,r.tasas.USD,null); return tablaCierre(c,quedaEfectivo(r,c),'vista previa si trabajan ambos')+(i.pregunta?'<p class="mu">Con 5 USD alcanza: al cerrar se pregunta quién los coge.</p>':'')+(i.aviso?`<p style="color:var(--bad)">${esc(i.aviso)}</p>`:''); })()}</div>
  <div class="card"><h2>Ventas (${d.ventas.length})</h2>${tablaVentas(d,true)}</div>`;
  const res=$('#res'), bus=$('#bus'); let catSel=null;
  const enCat=n=>{ const k=normNom(n); return !!k && S.cat.some(c=>normNom(c.nombre)===k); };
  const revisaCat=()=>{ const n=$('#nom').value.trim(), w=$('#acat'); if(!n||enCat(n)){ w.style.display='none'; $('#acchk').checked=false; return; } if(w.style.display==='none'){ w.style.display='block'; $('#acchk').checked=true; $('#acsel').value=catSel||'Otros'; $('#acnuevaw').style.display='none'; $('#acrow').style.display='flex'; } };
  $('#nom').oninput=revisaCat;
  $('#acchk').onchange=()=>{ $('#acrow').style.display=$('#acchk').checked?'flex':'none'; };
  $('#acsel').onchange=()=>{ const nv=$('#acsel').value==='__nueva'; $('#acnuevaw').style.display=nv?'block':'none'; if(nv) $('#acnueva').focus(); };
  const lista=items=>res.innerHTML=items.slice(0,12).map(c=>`<button class="btn sec sm" data-id="${c.id}">${esc(c.nombre)} · <b>${fmt(c.precio)} ${c.moneda==='CUP'?'':c.moneda}</b></button>`).join('');
  bus.oninput=()=>{ const q=bus.value.toLowerCase().normalize('NFD').replace(/\p{M}/gu,''); lista(q?S.cat.filter(c=>c.nombre.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').includes(q)):[]); if(q) res.insertAdjacentHTML('beforeend',`<button class="btn sec sm" data-libre="1">+ Otro: "${esc(bus.value)}"</button>`); };
  $('#cats').onclick=e=>{ const c=e.target.dataset.c; if(!c) return; $('#cats').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===e.target)); catSel=c; lista(S.cat.filter(x=>x.cat===c)); };
  res.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const f=$('#form'); f.style.display='block';
    if (b.dataset.libre){ $('#nom').value=bus.value; $('#pre').value=''; $('#cos').value=0; $('#mon').value='CUP'; }
    else { const c=S.cat.find(x=>x.id===b.dataset.id); $('#nom').value=c.nombre; $('#pre').value=c.precio; $('#cos').value=c.costo||0; $('#mon').value=c.moneda; $('#mcos').value='CUP'; }
    $('#acat').style.display='none'; revisaCat(); $('#pre').focus(); };
  $('#can').onclick=()=>{ $('#form').style.display='none'; };
  $('#add').onclick=async()=>{ const v={id:uid(),t:new Date().toISOString(),nombre:$('#nom').value.trim(),cant:+$('#cant').value||1,precio:+$('#pre').value||0,moneda:$('#mon').value,costo:+$('#cos').value||0,monedaCosto:$('#mcos').value,cliente:$('#cli').value,nota:$('#nota').value.trim()};
    if(!v.nombre) return alert('Falta el producto.');
    let alCat=false; if ($('#acat').style.display!=='none' && $('#acchk').checked && !enCat(v.nombre)){
      let cat=$('#acsel').value; if(cat==='__nueva') cat=$('#acnueva').value.trim(); if(!cat) return alert('Escribe la nueva categoría o desmarca "Agregar al catálogo".');
      S.cat.push({id:uid(),cat,nombre:v.nombre,precio:v.precio,moneda:v.moneda,costo:v.costo}); await DB.set('catalogo',S.cat); alCat=true; }
    d.ventas.push(v); await DB.guardarDia(d); toast(alCat?'Venta agregada y guardada en el catálogo':'Venta agregada'); pintar(); };
  $('#gchips').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const g=S.gcat.find(x=>x.id===b.dataset.g); $('#gdes').value=g.nombre; $('#gmon').value=g.monto; $('#gmo').value=g.moneda; $('#gef').checked=!!g.efectivo; $('#gcan').value=1; $('#gcan').focus(); };
  $('#gadd').onclick=async()=>{ const cant=+$('#gcan').value||1, unit=+$('#gmon').value||0; const g={id:uid(),desc:$('#gdes').value.trim(),cant,unit,monto:unit*cant,moneda:$('#gmo').value,efectivo:$('#gef').checked}; if(!g.desc||!g.monto) return; d.gastos.push(g); await DB.guardarDia(d); toast('Gasto agregado'); pintar(); };
  $('#main').querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{ if(!confirm('¿Borrar esta línea?')) return; d.ventas=d.ventas.filter(x=>x.id!==b.dataset.del); d.gastos=d.gastos.filter(x=>x.id!==b.dataset.del); await DB.guardarDia(d); pintar(); });
  $('#cerrar').onclick=()=>cerrarDia(d);
}
function tablaVentas(d,editable){
  const filas=d.ventas.map(v=>`<tr><td>${new Date(v.t).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}</td><td>${esc(v.nombre)}${v.nota?`<div class="mu">${esc(v.nota)}</div>`:''}</td><td class="n">${v.cant}</td><td class="n">${fmt(v.precio*v.cant)} ${v.moneda==='CUP'?'':v.moneda==='TRANSF'?'TR':v.moneda}</td><td class="n">${v.costo?fmt(v.costo*v.cant):''}</td>${editable?`<td><button class="btn bad sm" data-del="${v.id}">×</button></td>`:''}</tr>`).reverse().join('');
  const gastos=(d.gastos||[]).map(g=>`<tr><td></td><td>Gasto: ${esc(g.desc)}${g.efectivo?' <span class="pill">efectivo</span>':''}</td><td class="n">${g.cant&&g.cant>1?g.cant:''}</td><td class="n">−${fmt(g.monto)} ${g.moneda==='CUP'?'':g.moneda}</td><td></td>${editable?`<td><button class="btn bad sm" data-del="${g.id}">×</button></td>`:''}</tr>`).join('');
  return `<table><tr><th>Hora</th><th>Producto</th><th class="n">Cant.</th><th class="n">Cobrado</th><th class="n">Costo</th>${editable?'<th></th>':''}</tr>${filas}${gastos}</table>`;
}
function cerrarDia(d){
  const r=resumen(d), R=S.cfg.reparto, man={}; let quien='ambos', c, info, elegido=null, aMano=false;
  const opts=[['ambos','Ambos'], ...R.trabajadores.slice(0,2).map(t=>[t,t])];
  $('#main').innerHTML=`<div class="card"><h2>Cerrar día ${esc(d.fecha)}</h2>
   <label>¿Quiénes trabajaron hoy?</label><div class="chips" id="quien">${opts.map(([k,v],i)=>`<button data-q="${esc(k)}" class="${i?'':'on'}">${esc(v)}</button>`).join('')}</div>
   <div class="row"><div><label>Renta (CUP)</label><input id="crenta" type="number"></div><div><label>Fondo (CUP)</label><input id="cfondo" type="number"></div></div>
   <p class="mu">El fondo se pone solo si a cada uno le tocan al menos ${fmt(R.minimo)} CUP. El aguinaldo deja la base en múltiplo de ${fmt(R.multiplo)}.</p>
   <div id="usd5"></div><div id="pagos"></div><div id="prev"></div>
   <br><div class="row"><button class="btn or" id="ok">Cerrar día</button><button class="btn sec" id="no">Volver</button></div></div>`;
  const prev=()=>{ $('#prev').innerHTML=tablaCierre(c,quedaEfectivo(r,c)); };
  const calc=()=>{ c=calcReparto(r,quien,R,man); info=pagoUSD(r,c,r.tasas.USD,elegido); aMano=false; $('#crenta').value=c.renta; $('#cfondo').value=c.fondo;
    const u=S.cfg.ultimo5usd;
    $('#usd5').innerHTML = info.pregunta ? `<h3>El CUP no alcanza por ${fmt(info.falta)}: con 5 USD basta. ¿Quién coge los 5 USD?</h3><div class="chips" id="q5">${c.pagos.map(p=>`<button data-n="${esc(p.nombre)}" class="${p.nombre===elegido?'on':''}">${esc(p.nombre)}</button>`).join('')}</div><p class="mu">${u?`La última vez los cogió ${esc(u.nombre)} (${esc(u.fecha)}).`:'Todavía no se ha dado este caso.'}</p>` : '';
    const q5=$('#q5'); if (q5) q5.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; elegido=b.dataset.n; calc(); };
    $('#pagos').innerHTML=c.pagos.map((p,i)=>`<h3>${esc(p.nombre)}: le tocan ${fmt(p.toca)} CUP</h3><div class="row"><div><label>Se le paga en CUP</label><input data-p="${i}" data-k="cup" type="number" value="${p.cup}"></div><div><label>En USD</label><input data-p="${i}" data-k="usd" type="number" value="${p.usd}"></div><div><label>En EUR</label><input data-p="${i}" data-k="eur" type="number" value="${p.eur}"></div></div>${p.cup<0?`<p class="mu">Devuelve ${fmt(-p.cup)} CUP a la caja.</p>`:''}`).join('')
      +(info.falta>0&&!info.pregunta&&!info.aviso?`<p class="mu">El CUP no alcanzaba por ${fmt(info.falta)}: se paga parte en USD (1 USD = ${fmt(r.tasas.USD)}).</p>`:'')
      +(info.aviso?`<p style="color:var(--bad)">${esc(info.aviso)}</p>`:'')
      +`<p class="mu">Puedes cambiar a mano lo que se le paga en CUP, USD o EUR. Un CUP negativo es lo que devuelve a la caja.</p>`;
    $('#pagos').querySelectorAll('input').forEach(i=>i.oninput=()=>{ aMano=true; c.pagos[+i.dataset.p][i.dataset.k]=+i.value||0; prev(); });
    prev(); };
  $('#quien').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; quien=b.dataset.q; $('#quien').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b)); calc(); };
  $('#crenta').onchange=()=>{ man.renta=+$('#crenta').value||0; calc(); };
  $('#cfondo').onchange=()=>{ man.fondo=+$('#cfondo').value||0; calc(); };
  $('#no').onclick=()=>pintar();
  $('#ok').onclick=async()=>{ if (info.pregunta && !elegido && !aMano) return alert('Elige quién coge los 5 USD.');
    const q=quedaEfectivo(r,c);
    if (q.CUP<0 && !confirm(`El efectivo CUP queda en ${fmt(q.CUP)}. ¿Cerrar igual?`)) return;
    if (!confirm('¿Cerrar el día? Después no se puede editar.')) return;
    d.estado='cerrado'; d.cerrado=new Date().toISOString(); d.tasas={...S.cfg.tasas}; d.cierre={...c, queda:q};
    await DB.guardarDia(d);
    if (info.pregunta && elegido && !aMano){ S.cfg.ultimo5usd={nombre:elegido, fecha:d.fecha}; await DB.set('cfg',S.cfg); } S.diaAbierto=null; toast('Día cerrado');
    if (confirm('¿Guardar ahora el archivo del día para verlo en otro equipo?')) exportar([d], `falcontech_${d.fecha}_${slug(d.equipo)}.json`);
    pintar(); };
  calc();
}
const slug = s => (s||'equipo').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-');

async function vHistorial(){
  const ds=(await DB.dias()).sort((a,b)=>b.fecha.localeCompare(a.fecha));
  const m=$('#main');
  m.innerHTML=`<div class="card"><h2>Días</h2>
   <div class="row"><button class="btn sec" id="exp">Exportar días cerrados</button><label class="btn sec" style="text-align:center;margin:0">Importar archivo<input type="file" id="imp" accept=".json" multiple hidden></label></div>
   <p class="mu">Para ver en esta PC los días cerrados en un teléfono: en el teléfono exporta el archivo, mándalo por WhatsApp o Telegram e impórtalo aquí.</p>
   <table><tr><th>Fecha</th><th>Equipo</th><th>Estado</th><th class="n">Ganancia CUP</th></tr>${ds.map(d=>`<tr data-id="${esc(d.id)}" style="cursor:pointer"><td>${esc(d.fecha)}</td><td>${esc(d.equipo)}</td><td><span class="pill ${d.estado==='cerrado'?'ok':'open'}">${d.estado}</span></td><td class="n">${fmt(resumen(d).gananciaCUP)}</td></tr>`).join('')}</table></div><div id="det"></div>`;
  m.querySelectorAll('tr[data-id]').forEach(tr=>tr.onclick=async()=>{ const d=await DB.dia(tr.dataset.id); $('#det').innerHTML=`<div class="card"><h2>${esc(d.fecha)} · ${esc(d.equipo)}</h2>${tablaTotales(resumen(d))}${d.cierre?tablaCierre(d.cierre,d.cierre.queda):''}<h3>Ventas</h3>${tablaVentas(d,false)}<br><button class="btn sec sm" id="csv">Descargar para Excel</button></div>`; $('#csv').onclick=()=>csv([d],`ventas_${d.fecha}.csv`); $('#det').scrollIntoView({behavior:'smooth'}); });
  $('#exp').onclick=()=>exportar(ds.filter(d=>d.estado==='cerrado'),`falcontech_dias_${hoyISO()}.json`);
  $('#imp').onchange=async e=>{ let n=0,o=0; for (const f of e.target.files){ try{ const j=JSON.parse(await f.text()); for (const d of (j.dias||[])){ if(d.estado!=='cerrado'){o++;continue;} const ya=await DB.dia(d.id); if(ya && ya.estado==='abierto'){o++;continue;} await DB.guardarDia(d); n++; } }catch(err){ alert('Archivo no válido: '+f.name); } }
    toast(`${n} día(s) importados`+(o?`, ${o} omitidos`:'')); vHistorial(); };
}
function exportar(dias,nombre){ descargar(JSON.stringify({app:'falcontech-taller',version:1,exportado:new Date().toISOString(),dias},null,1),nombre,'application/json'); }
function csv(dias,nombre){
  const L=[['Fecha','Equipo','Hora','Producto','Cliente','Cantidad','Precio','Moneda','Total','Costo unidad','Moneda costo','Nota']];
  for (const d of dias){
    for (const v of d.ventas) L.push([d.fecha,d.equipo,new Date(v.t).toLocaleTimeString('es-ES'),v.nombre,v.cliente,v.cant,v.precio,MONEDAS[v.moneda],v.precio*v.cant,v.costo,MONEDAS[v.monedaCosto||'CUP'],v.nota]);
    for (const g of (d.gastos||[])) L.push([d.fecha,d.equipo,'','Gasto: '+g.desc,'',g.cant||1,g.unit??g.monto,MONEDAS[g.moneda],-g.monto,'','',g.efectivo?'sale del efectivo':'']);
    const c=d.cierre; if (c){ const f=(n,m,mo)=>L.push([d.fecha,d.equipo,'',n,'','','',mo||'CUP',m,'','','cierre']);
      f('Renta',-c.renta); f('Fondo',-c.fondo); f('Aguinaldo',-c.aguinaldo);
      for (const p of c.pagos){ if(p.cup) f((p.cup<0?'Devuelve ':'Pago ')+p.nombre,-p.cup); if(p.usd) f('Pago '+p.nombre,-p.usd,'USD'); if(p.eur) f('Pago '+p.nombre,-p.eur,'EUR'); }
      f('Quedó en efectivo',c.queda.CUP); f('Quedó en efectivo',c.queda.USD,'USD'); f('Quedó en efectivo',c.queda.EUR,'EUR'); }
  }
  descargar('\ufeff'+L.map(r=>r.map(c=>`"${String(c??'').replace(/"/g,'""')}"`).join(';')).join('\r\n'),nombre,'text/csv');
}
function descargar(txt,nombre,tipo){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([txt],{type:tipo})); a.download=nombre; document.body.appendChild(a); a.click(); a.remove(); }

async function vReportes(){
  const m=$('#main'); const hoy=hoyISO(); const ini=hoy.slice(0,8)+'01';
  m.innerHTML=`<div class="card"><h2>Reporte por fechas</h2><div class="row"><div><label>Desde</label><input type="date" id="d1" value="${ini}"></div><div><label>Hasta</label><input type="date" id="d2" value="${hoy}"></div></div><br><div class="row"><button class="btn" id="ver">Ver</button><button class="btn sec" id="csv">Descargar para Excel</button></div></div><div id="rep"></div>`;
  const sel=async()=>(await DB.dias()).filter(d=>d.estado==='cerrado'&&d.fecha>=$('#d1').value&&d.fecha<=$('#d2').value);
  $('#ver').onclick=async()=>{ const ds=await sel(); const z=()=>({CUP:0,TRANSF:0,USD:0,EUR:0});
    const acc={porMoneda:z(),costos:z(),gastos:z(),costosTot:0,gastosTot:0,gananciaCUP:0,prod:{}}, c={renta:0,fondo:0,aguinaldo:0,pagos:[]}, q={CUP:0,USD:0,EUR:0}, per={};
    for (const d of ds){ const r=resumen(d); for (const k in acc.porMoneda){ acc.porMoneda[k]+=r.porMoneda[k]; acc.costos[k]+=r.costos[k]; acc.gastos[k]+=r.gastos[k]; } acc.gananciaCUP+=r.gananciaCUP; acc.costosTot+=r.costosTot; acc.gastosTot+=r.gastosTot;
      for (const [n,p] of Object.entries(r.prod)){ const a=acc.prod[n]||(acc.prod[n]={cant:0,total:0}); a.cant+=p.cant; a.total+=p.total; }
      const k=d.cierre; if (k){ c.renta+=k.renta; c.fondo+=k.fondo; c.aguinaldo+=k.aguinaldo; for (const m in q) q[m]+=k.queda[m];
        for (const p of k.pagos){ const a=per[p.nombre]||(per[p.nombre]={nombre:p.nombre,cup:0,usd:0,eur:0}); a.cup+=p.cup; a.usd+=p.usd; a.eur+=p.eur; } } }
    c.pagos=Object.values(per);
    const top=Object.entries(acc.prod).sort((a,b)=>b[1].cant-a[1].cant).slice(0,20);
    $('#rep').innerHTML=`<div class="card"><h2>${ds.length} día(s) cerrados</h2>${tablaTotales(acc)}${tablaCierre(c,q,'total del período')}</div><div class="card"><h2>Lo más vendido</h2><table><tr><th>Producto</th><th class="n">Cant.</th><th class="n">Total CUP</th></tr>${top.map(([n,p])=>`<tr><td>${esc(n)}</td><td class="n">${p.cant}</td><td class="n">${fmt(p.total)}</td></tr>`).join('')}</table></div>`; };
  $('#csv').onclick=async()=>csv(await sel(),`ventas_${$('#d1').value}_a_${$('#d2').value}.csv`);
  $('#ver').onclick();
}

function vCatalogo(){
  const m=$('#main'); const cats=[...new Set(S.cat.map(c=>c.cat))];
  m.innerHTML=`<div class="card"><h2>Catálogo y precios</h2><p class="mu">Los cambios se guardan en este equipo. El costo se usa para calcular la ganancia.</p>
   ${cats.map(c=>`<h3>${esc(c)}</h3><table><tr><th>Nombre</th><th class="n">Precio</th><th>Moneda</th><th class="n">Costo</th><th></th></tr>${S.cat.filter(x=>x.cat===c).map(x=>`<tr><td><input data-k="nombre" data-id="${x.id}" value="${esc(x.nombre)}"></td><td><input data-k="precio" data-id="${x.id}" type="number" value="${x.precio}" style="width:110px"></td><td><select data-k="moneda" data-id="${x.id}">${Object.keys(MONEDAS).map(k=>`<option ${k===x.moneda?'selected':''}>${k}</option>`).join('')}</select></td><td><input data-k="costo" data-id="${x.id}" type="number" value="${x.costo||0}" style="width:110px"></td><td><button class="btn bad sm" data-del="${x.id}">×</button></td></tr>`).join('')}</table>`).join('')}
   <h3>Agregar</h3><div class="row"><input id="ncat" list="lcats" placeholder="Categoría"><datalist id="lcats">${cats.map(c=>`<option>${esc(c)}</option>`).join('')}</datalist><input id="nnom" placeholder="Nombre"><input id="npre" type="number" placeholder="Precio"><input id="ncos" type="number" placeholder="Costo"><button class="btn" id="nadd">Agregar</button></div>
   <br><div class="row"><button class="btn sec" id="cexp">Exportar catálogo</button><label class="btn sec" style="text-align:center;margin:0">Importar catálogo<input type="file" id="cimp" accept=".json" hidden></label></div></div><div class="card" id="gcat"></div>`;
  m.querySelectorAll('[data-k]').forEach(i=>i.onchange=async()=>{ const x=S.cat.find(c=>c.id===i.dataset.id); x[i.dataset.k]= i.type==='number'?+i.value:i.value; await DB.set('catalogo',S.cat); toast('Guardado'); });
  m.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{ if(!confirm('¿Quitar del catálogo?')) return; S.cat=S.cat.filter(c=>c.id!==b.dataset.del); await DB.set('catalogo',S.cat); vCatalogo(); });
  $('#nadd').onclick=async()=>{ const x={id:uid(),cat:$('#ncat').value.trim()||'Otros',nombre:$('#nnom').value.trim(),precio:+$('#npre').value||0,moneda:'CUP',costo:+$('#ncos').value||0}; if(!x.nombre) return; S.cat.push(x); await DB.set('catalogo',S.cat); vCatalogo(); };
  $('#cexp').onclick=()=>descargar(JSON.stringify({app:'falcontech-taller',catalogo:S.cat,gastos:S.gcat},null,1),'falcontech_catalogo.json','application/json');
  pintaGcat();
  $('#cimp').onchange=async e=>{ try{ const j=JSON.parse(await e.target.files[0].text()); if(!Array.isArray(j.catalogo)) throw 0; if(!confirm('¿Reemplazar el catálogo de este equipo?')) return; S.cat=j.catalogo; await DB.set('catalogo',S.cat); if(Array.isArray(j.gastos)){ S.gcat=j.gastos; await DB.set('gastos_cat',S.gcat); } vCatalogo(); toast('Catálogo importado'); }catch{ alert('Archivo no válido'); } };
}

function pintaGcat(){
  const e=$('#gcat'); if(!e) return;
  e.innerHTML=`<h2>Catálogo de gastos</h2><p class="mu">Para elegirlos rápido en "Gastos del día". Marca "Efectivo" si ese gasto se paga con el efectivo del día. Renta, fondo y aguinaldo no van aquí: se calculan al cerrar.</p>
   <table><tr><th>Nombre</th><th class="n">Monto</th><th>Moneda</th><th>Efectivo</th><th></th></tr>${S.gcat.map(g=>`<tr><td><input data-gk="nombre" data-id="${g.id}" value="${esc(g.nombre)}"></td><td><input data-gk="monto" data-id="${g.id}" type="number" value="${g.monto}" style="width:110px"></td><td><select data-gk="moneda" data-id="${g.id}">${Object.keys(MONEDAS).map(k=>`<option ${k===g.moneda?'selected':''}>${k}</option>`).join('')}</select></td><td><input data-gk="efectivo" data-id="${g.id}" type="checkbox" ${g.efectivo?'checked':''} style="width:auto"></td><td><button class="btn bad sm" data-gdel="${g.id}">×</button></td></tr>`).join('')}</table>
   <h3>Agregar gasto</h3><div class="row"><input id="gnom" placeholder="Nombre"><input id="gmn" type="number" placeholder="Monto"><button class="btn" id="gnadd">Agregar</button></div>`;
  e.querySelectorAll('[data-gk]').forEach(i=>i.onchange=async()=>{ const g=S.gcat.find(x=>x.id===i.dataset.id); const k=i.dataset.gk; g[k]= k==='efectivo'?i.checked : i.type==='number'?+i.value : i.value; await DB.set('gastos_cat',S.gcat); toast('Guardado'); });
  e.querySelectorAll('[data-gdel]').forEach(b=>b.onclick=async()=>{ if(!confirm('¿Quitar este gasto del catálogo?')) return; S.gcat=S.gcat.filter(g=>g.id!==b.dataset.gdel); await DB.set('gastos_cat',S.gcat); pintaGcat(); });
  $('#gnadd').onclick=async()=>{ const g={id:uid(),nombre:$('#gnom').value.trim(),monto:+$('#gmn').value||0,moneda:'CUP',efectivo:false}; if(!g.nombre) return; S.gcat.push(g); await DB.set('gastos_cat',S.gcat); pintaGcat(); };
}

function vAjustes(){
  const m=$('#main'); const c=S.cfg, R=c.reparto;
  m.innerHTML=`<div class="card"><h2>Este equipo</h2><label>Nombre</label><input id="eq" value="${esc(c.equipo)}"></div>
  <div class="card"><h2>Tasas de cambio (a CUP)</h2><div class="row"><div><label>1 USD =</label><input id="tu" type="number" value="${c.tasas.USD||''}"></div><div><label>1 EUR =</label><input id="te" type="number" value="${c.tasas.EUR||''}"></div></div><p class="mu">Se usan para sumar a la ganancia (base del 30 %) las ventas en USD y EUR, y para pagar en USD cuando el CUP no alcanza. Se guardan con cada día al cerrarlo.</p></div>
  <div class="card"><h2>Reparto de ganancias</h2><p class="mu">Al cerrar el día se pregunta quiénes trabajaron (Ambos, o uno solo).</p>
   <div class="row"><div><label>Trabajador 1</label><input id="t1" value="${esc(R.trabajadores[0])}"></div><div><label>Trabajador 2</label><input id="t2" value="${esc(R.trabajadores[1])}"></div></div>
   <div class="row"><div><label>% de la ganancia para los trabajadores</label><input id="rpct" type="number" value="${R.pct}"></div><div><label>Renta (CUP)</label><input id="rren" type="number" value="${R.renta}"></div><div><label>Fondo (CUP)</label><input id="rfon" type="number" value="${R.fondo}"></div></div>
   <div class="row"><div><label>Mínimo por trabajador para poner fondo</label><input id="rmin" type="number" value="${R.minimo}"></div><div><label>Aguinaldo: redondear la base a múltiplo de</label><input id="rmul" type="number" value="${R.multiplo}"></div></div></div>
  <div class="card"><button class="btn" id="g">Guardar ajustes</button> <span class="mu">v0.2.2</span></div>`;
  $('#g').onclick=async()=>{ c.equipo=$('#eq').value.trim(); c.tasas={USD:+$('#tu').value||0,EUR:+$('#te').value||0};
    const t1=$('#t1').value.trim(), t2=$('#t2').value.trim(); if(!t1||!t2) return alert('Faltan los nombres de los trabajadores.');
    c.reparto={trabajadores:[t1,t2], pct:+$('#rpct').value||0, renta:+$('#rren').value||0, fondo:+$('#rfon').value||0, minimo:+$('#rmin').value||0, multiplo:+$('#rmul').value||0};
    if (c.reparto.pct>100) return alert('El porcentaje no puede pasar de 100.');
    await DB.set('cfg',c); toast('Ajustes guardados'); pintar(); };
}

iniciar();
