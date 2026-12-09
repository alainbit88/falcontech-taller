// FALCONTECH Taller v0.1 — app local (sin servidor). Datos en IndexedDB de cada equipo.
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

let S = {cfg:null, cat:[], tab:'hoy', diaAbierto:null};

async function iniciar(){
  await DB.open();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  S.cfg = await DB.get('cfg');
  if (!S.cfg){ S.cfg={equipoId:uid(), equipo:'', tasas:{USD:0,EUR:0}, socios:[]}; await DB.set('cfg',S.cfg); }
  S.cat = await DB.get('catalogo');
  if (!S.cat){ S.cat=[]; for (const g of CATALOGO_INICIAL) for (const it of g.items) S.cat.push({id:uid(),cat:g.cat,nombre:it[0],precio:it[3]?it[4]:it[1],moneda:it[3]||'CUP',costo:it[2]}); await DB.set('catalogo',S.cat); }
  await cargarAbierto();
  document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{ S.tab=b.dataset.tab; document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b)); pintar(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
  pintar();
}
async function cargarAbierto(){ const ds=await DB.dias(); S.diaAbierto = ds.find(d=>d.estado==='abierto' && d.equipoId===S.cfg.equipoId) || null; }

// ---------- cálculos ----------
function aCUP(monto, moneda){ if (moneda==='USD') return monto*(S.cfg.tasas.USD||0); if (moneda==='EUR') return monto*(S.cfg.tasas.EUR||0); return monto; }
function resumen(dia){
  const r={porMoneda:{CUP:0,TRANSF:0,USD:0,EUR:0}, costos:{CUP:0,TRANSF:0,USD:0,EUR:0}, gastos:{CUP:0,TRANSF:0,USD:0,EUR:0}, ventas:0, piezas:0, prod:{}};
  for (const v of dia.ventas){ const t=v.precio*v.cant; r.porMoneda[v.moneda]+=t; r.costos[v.monedaCosto||'CUP']+=(v.costo||0)*v.cant; r.ventas++; r.piezas+=v.cant;
    const p=r.prod[v.nombre]||(r.prod[v.nombre]={cant:0,total:0}); p.cant+=v.cant; p.total+=aCUP(t,v.moneda); }
  for (const g of (dia.gastos||[])) r.gastos[g.moneda]+=g.monto;
  const tasas=dia.tasas||S.cfg.tasas;
  const cv=(m,mo)=> mo==='USD'?m*(tasas.USD||0): mo==='EUR'?m*(tasas.EUR||0): m;
  r.brutoCUP = Object.entries(r.porMoneda).reduce((a,[m,v])=>a+cv(v,m),0);
  r.costoCUP = Object.entries(r.costos).reduce((a,[m,v])=>a+cv(v,m),0);
  r.gastoCUP = Object.entries(r.gastos).reduce((a,[m,v])=>a+cv(v,m),0);
  r.gananciaCUP = r.brutoCUP - r.costoCUP - r.gastoCUP;
  const socios = dia.socios || S.cfg.socios;
  r.reparto = socios.filter(s=>s.pct>0).map(s=>({nombre:s.nombre, monto:r.gananciaCUP*s.pct/100}));
  return r;
}
function tablaTotales(r){
  return `<div class="tot">
   <div><small>Efectivo CUP</small><b>${fmt(r.porMoneda.CUP)}</b></div>
   <div><small>Transferencia</small><b>${fmt(r.porMoneda.TRANSF)}</b></div>
   <div><small>USD</small><b>${fmt(r.porMoneda.USD)}</b></div>
   <div><small>EUR</small><b>${fmt(r.porMoneda.EUR)}</b></div>
   <div><small>Costo de piezas (CUP)</small><b>${fmt(r.costoCUP)}</b></div>
   <div><small>Gastos (CUP)</small><b>${fmt(r.gastoCUP)}</b></div>
   <div><small>Ganancia (CUP)</small><b style="color:var(--ok)">${fmt(r.gananciaCUP)}</b></div>
  </div>${r.reparto.length?`<h3>Reparto</h3><table>${r.reparto.map(x=>`<tr><td>${esc(x.nombre)}</td><td class="n">${fmt(x.monto)} CUP</td></tr>`).join('')}</table>`:''}`;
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
    <br><br><div class="row"><button class="btn" id="add">Agregar venta</button><button class="btn sec" id="can">Cancelar</button></div>
   </div>
  </div>
  <div class="card"><h2>Gasto del día</h2><div class="row"><input id="gdes" placeholder="Descripción"><input id="gmon" type="number" placeholder="Monto"><select id="gmo">${Object.entries(MONEDAS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><button class="btn sec" id="gadd">Agregar</button></div></div>
  <div class="card"><h2>Totales</h2>${tablaTotales(r)}</div>
  <div class="card"><h2>Ventas (${d.ventas.length})</h2>${tablaVentas(d,true)}</div>`;
  const res=$('#res'), bus=$('#bus');
  const lista=items=>res.innerHTML=items.slice(0,12).map(c=>`<button class="btn sec sm" data-id="${c.id}">${esc(c.nombre)} · <b>${fmt(c.precio)} ${c.moneda==='CUP'?'':c.moneda}</b></button>`).join('');
  bus.oninput=()=>{ const q=bus.value.toLowerCase().normalize('NFD').replace(/\p{M}/gu,''); lista(q?S.cat.filter(c=>c.nombre.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').includes(q)):[]); if(q) res.insertAdjacentHTML('beforeend',`<button class="btn sec sm" data-libre="1">+ Otro: "${esc(bus.value)}"</button>`); };
  $('#cats').onclick=e=>{ const c=e.target.dataset.c; if(!c) return; $('#cats').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===e.target)); lista(S.cat.filter(x=>x.cat===c)); };
  res.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const f=$('#form'); f.style.display='block';
    if (b.dataset.libre){ $('#nom').value=bus.value; $('#pre').value=''; $('#cos').value=0; $('#mon').value='CUP'; }
    else { const c=S.cat.find(x=>x.id===b.dataset.id); $('#nom').value=c.nombre; $('#pre').value=c.precio; $('#cos').value=c.costo||0; $('#mon').value=c.moneda; $('#mcos').value='CUP'; }
    $('#pre').focus(); };
  $('#can').onclick=()=>{ $('#form').style.display='none'; };
  $('#add').onclick=async()=>{ const v={id:uid(),t:new Date().toISOString(),nombre:$('#nom').value.trim(),cant:+$('#cant').value||1,precio:+$('#pre').value||0,moneda:$('#mon').value,costo:+$('#cos').value||0,monedaCosto:$('#mcos').value,cliente:$('#cli').value,nota:$('#nota').value.trim()};
    if(!v.nombre) return alert('Falta el producto.'); d.ventas.push(v); await DB.guardarDia(d); toast('Venta agregada'); pintar(); };
  $('#gadd').onclick=async()=>{ const g={id:uid(),desc:$('#gdes').value.trim(),monto:+$('#gmon').value||0,moneda:$('#gmo').value}; if(!g.desc||!g.monto) return; d.gastos.push(g); await DB.guardarDia(d); toast('Gasto agregado'); pintar(); };
  $('#main').querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{ if(!confirm('¿Borrar esta línea?')) return; d.ventas=d.ventas.filter(x=>x.id!==b.dataset.del); d.gastos=d.gastos.filter(x=>x.id!==b.dataset.del); await DB.guardarDia(d); pintar(); });
  $('#cerrar').onclick=()=>cerrarDia(d);
}
function tablaVentas(d,editable){
  const filas=d.ventas.map(v=>`<tr><td>${new Date(v.t).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}</td><td>${esc(v.nombre)}${v.nota?`<div class="mu">${esc(v.nota)}</div>`:''}</td><td class="n">${v.cant}</td><td class="n">${fmt(v.precio*v.cant)} ${v.moneda==='CUP'?'':v.moneda==='TRANSF'?'TR':v.moneda}</td><td class="n">${v.costo?fmt(v.costo*v.cant):''}</td>${editable?`<td><button class="btn bad sm" data-del="${v.id}">×</button></td>`:''}</tr>`).reverse().join('');
  const gastos=(d.gastos||[]).map(g=>`<tr><td></td><td>Gasto: ${esc(g.desc)}</td><td></td><td class="n">−${fmt(g.monto)} ${g.moneda==='CUP'?'':g.moneda}</td><td></td>${editable?`<td><button class="btn bad sm" data-del="${g.id}">×</button></td>`:''}</tr>`).join('');
  return `<table><tr><th>Hora</th><th>Producto</th><th class="n">Cant.</th><th class="n">Cobrado</th><th class="n">Costo</th>${editable?'<th></th>':''}</tr>${filas}${gastos}</table>`;
}
async function cerrarDia(d){
  const r=resumen(d);
  if (!confirm(`¿Cerrar el día ${d.fecha}?\n\nEfectivo CUP: ${fmt(r.porMoneda.CUP)}\nTransferencia: ${fmt(r.porMoneda.TRANSF)}\nUSD: ${fmt(r.porMoneda.USD)}  EUR: ${fmt(r.porMoneda.EUR)}\nGanancia: ${fmt(r.gananciaCUP)} CUP\n\nDespués no se puede editar.`)) return;
  d.estado='cerrado'; d.cerrado=new Date().toISOString(); d.tasas={...S.cfg.tasas}; d.socios=S.cfg.socios.map(s=>({...s}));
  await DB.guardarDia(d); S.diaAbierto=null; toast('Día cerrado');
  if (confirm('¿Guardar ahora el archivo del día para verlo en otro equipo?')) exportar([d], `falcontech_${d.fecha}_${slug(d.equipo)}.json`);
  pintar();
}
const slug = s => (s||'equipo').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-');

async function vHistorial(){
  const ds=(await DB.dias()).sort((a,b)=>b.fecha.localeCompare(a.fecha));
  const m=$('#main');
  m.innerHTML=`<div class="card"><h2>Días</h2>
   <div class="row"><button class="btn sec" id="exp">Exportar días cerrados</button><label class="btn sec" style="text-align:center;margin:0">Importar archivo<input type="file" id="imp" accept=".json" multiple hidden></label></div>
   <p class="mu">Para ver en esta PC los días cerrados en un teléfono: en el teléfono exporta el archivo, mándalo por WhatsApp o Telegram e impórtalo aquí.</p>
   <table><tr><th>Fecha</th><th>Equipo</th><th>Estado</th><th class="n">Ganancia CUP</th></tr>${ds.map(d=>`<tr data-id="${esc(d.id)}" style="cursor:pointer"><td>${esc(d.fecha)}</td><td>${esc(d.equipo)}</td><td><span class="pill ${d.estado==='cerrado'?'ok':'open'}">${d.estado}</span></td><td class="n">${fmt(resumen(d).gananciaCUP)}</td></tr>`).join('')}</table></div><div id="det"></div>`;
  m.querySelectorAll('tr[data-id]').forEach(tr=>tr.onclick=async()=>{ const d=await DB.dia(tr.dataset.id); $('#det').innerHTML=`<div class="card"><h2>${esc(d.fecha)} · ${esc(d.equipo)}</h2>${tablaTotales(resumen(d))}<h3>Ventas</h3>${tablaVentas(d,false)}<br><button class="btn sec sm" id="csv">Descargar para Excel</button></div>`; $('#csv').onclick=()=>csv([d],`ventas_${d.fecha}.csv`); $('#det').scrollIntoView({behavior:'smooth'}); });
  $('#exp').onclick=()=>exportar(ds.filter(d=>d.estado==='cerrado'),`falcontech_dias_${hoyISO()}.json`);
  $('#imp').onchange=async e=>{ let n=0,o=0; for (const f of e.target.files){ try{ const j=JSON.parse(await f.text()); for (const d of (j.dias||[])){ if(d.estado!=='cerrado'){o++;continue;} const ya=await DB.dia(d.id); if(ya && ya.estado==='abierto'){o++;continue;} await DB.guardarDia(d); n++; } }catch(err){ alert('Archivo no válido: '+f.name); } }
    toast(`${n} día(s) importados`+(o?`, ${o} omitidos`:'')); vHistorial(); };
}
function exportar(dias,nombre){ descargar(JSON.stringify({app:'falcontech-taller',version:1,exportado:new Date().toISOString(),dias},null,1),nombre,'application/json'); }
function csv(dias,nombre){
  const L=[['Fecha','Equipo','Hora','Producto','Cliente','Cantidad','Precio','Moneda','Total','Costo unidad','Moneda costo','Nota']];
  for (const d of dias) for (const v of d.ventas) L.push([d.fecha,d.equipo,new Date(v.t).toLocaleTimeString('es-ES'),v.nombre,v.cliente,v.cant,v.precio,MONEDAS[v.moneda],v.precio*v.cant,v.costo,MONEDAS[v.monedaCosto||'CUP'],v.nota]);
  descargar('\ufeff'+L.map(r=>r.map(c=>`"${String(c??'').replace(/"/g,'""')}"`).join(';')).join('\r\n'),nombre,'text/csv');
}
function descargar(txt,nombre,tipo){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([txt],{type:tipo})); a.download=nombre; document.body.appendChild(a); a.click(); a.remove(); }

async function vReportes(){
  const m=$('#main'); const hoy=hoyISO(); const ini=hoy.slice(0,8)+'01';
  m.innerHTML=`<div class="card"><h2>Reporte por fechas</h2><div class="row"><div><label>Desde</label><input type="date" id="d1" value="${ini}"></div><div><label>Hasta</label><input type="date" id="d2" value="${hoy}"></div></div><br><div class="row"><button class="btn" id="ver">Ver</button><button class="btn sec" id="csv">Descargar para Excel</button></div></div><div id="rep"></div>`;
  const sel=async()=>(await DB.dias()).filter(d=>d.estado==='cerrado'&&d.fecha>=$('#d1').value&&d.fecha<=$('#d2').value);
  $('#ver').onclick=async()=>{ const ds=await sel(); const tot={ventas:[],gastos:[]}; const acc={porMoneda:{CUP:0,TRANSF:0,USD:0,EUR:0},costoCUP:0,gastoCUP:0,gananciaCUP:0,prod:{},rep:{}};
    for (const d of ds){ const r=resumen(d); for (const k in acc.porMoneda) acc.porMoneda[k]+=r.porMoneda[k]; acc.costoCUP+=r.costoCUP; acc.gastoCUP+=r.gastoCUP; acc.gananciaCUP+=r.gananciaCUP;
      for (const [n,p] of Object.entries(r.prod)){ const a=acc.prod[n]||(acc.prod[n]={cant:0,total:0}); a.cant+=p.cant; a.total+=p.total; }
      for (const x of r.reparto) acc.rep[x.nombre]=(acc.rep[x.nombre]||0)+x.monto; }
    acc.reparto=Object.entries(acc.rep).map(([nombre,monto])=>({nombre,monto}));
    const top=Object.entries(acc.prod).sort((a,b)=>b[1].cant-a[1].cant).slice(0,20);
    $('#rep').innerHTML=`<div class="card"><h2>${ds.length} día(s) cerrados</h2>${tablaTotales(acc)}</div><div class="card"><h2>Lo más vendido</h2><table><tr><th>Producto</th><th class="n">Cant.</th><th class="n">Total CUP</th></tr>${top.map(([n,p])=>`<tr><td>${esc(n)}</td><td class="n">${p.cant}</td><td class="n">${fmt(p.total)}</td></tr>`).join('')}</table></div>`; };
  $('#csv').onclick=async()=>csv(await sel(),`ventas_${$('#d1').value}_a_${$('#d2').value}.csv`);
  $('#ver').onclick();
}

function vCatalogo(){
  const m=$('#main'); const cats=[...new Set(S.cat.map(c=>c.cat))];
  m.innerHTML=`<div class="card"><h2>Catálogo y precios</h2><p class="mu">Los cambios se guardan en este equipo. El costo se usa para calcular la ganancia.</p>
   ${cats.map(c=>`<h3>${esc(c)}</h3><table><tr><th>Nombre</th><th class="n">Precio</th><th>Moneda</th><th class="n">Costo</th><th></th></tr>${S.cat.filter(x=>x.cat===c).map(x=>`<tr><td><input data-k="nombre" data-id="${x.id}" value="${esc(x.nombre)}"></td><td><input data-k="precio" data-id="${x.id}" type="number" value="${x.precio}" style="width:110px"></td><td><select data-k="moneda" data-id="${x.id}">${Object.keys(MONEDAS).map(k=>`<option ${k===x.moneda?'selected':''}>${k}</option>`).join('')}</select></td><td><input data-k="costo" data-id="${x.id}" type="number" value="${x.costo||0}" style="width:110px"></td><td><button class="btn bad sm" data-del="${x.id}">×</button></td></tr>`).join('')}</table>`).join('')}
   <h3>Agregar</h3><div class="row"><input id="ncat" list="lcats" placeholder="Categoría"><datalist id="lcats">${cats.map(c=>`<option>${esc(c)}</option>`).join('')}</datalist><input id="nnom" placeholder="Nombre"><input id="npre" type="number" placeholder="Precio"><input id="ncos" type="number" placeholder="Costo"><button class="btn" id="nadd">Agregar</button></div>
   <br><div class="row"><button class="btn sec" id="cexp">Exportar catálogo</button><label class="btn sec" style="text-align:center;margin:0">Importar catálogo<input type="file" id="cimp" accept=".json" hidden></label></div></div>`;
  m.querySelectorAll('[data-k]').forEach(i=>i.onchange=async()=>{ const x=S.cat.find(c=>c.id===i.dataset.id); x[i.dataset.k]= i.type==='number'?+i.value:i.value; await DB.set('catalogo',S.cat); toast('Guardado'); });
  m.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{ if(!confirm('¿Quitar del catálogo?')) return; S.cat=S.cat.filter(c=>c.id!==b.dataset.del); await DB.set('catalogo',S.cat); vCatalogo(); });
  $('#nadd').onclick=async()=>{ const x={id:uid(),cat:$('#ncat').value.trim()||'Otros',nombre:$('#nnom').value.trim(),precio:+$('#npre').value||0,moneda:'CUP',costo:+$('#ncos').value||0}; if(!x.nombre) return; S.cat.push(x); await DB.set('catalogo',S.cat); vCatalogo(); };
  $('#cexp').onclick=()=>descargar(JSON.stringify({app:'falcontech-taller',catalogo:S.cat},null,1),'falcontech_catalogo.json','application/json');
  $('#cimp').onchange=async e=>{ try{ const j=JSON.parse(await e.target.files[0].text()); if(!Array.isArray(j.catalogo)) throw 0; if(!confirm('¿Reemplazar el catálogo de este equipo?')) return; S.cat=j.catalogo; await DB.set('catalogo',S.cat); vCatalogo(); toast('Catálogo importado'); }catch{ alert('Archivo no válido'); } };
}

function vAjustes(){
  const m=$('#main'); const c=S.cfg;
  m.innerHTML=`<div class="card"><h2>Este equipo</h2><label>Nombre</label><input id="eq" value="${esc(c.equipo)}"></div>
  <div class="card"><h2>Tasas de cambio (a CUP)</h2><div class="row"><div><label>1 USD =</label><input id="tu" type="number" value="${c.tasas.USD||''}"></div><div><label>1 EUR =</label><input id="te" type="number" value="${c.tasas.EUR||''}"></div></div><p class="mu">Se guardan con cada día al cerrarlo.</p></div>
  <div class="card"><h2>Reparto de ganancias</h2><p class="mu">Porcentaje de la ganancia del día para cada socio.</p><div id="soc">${c.socios.map((s,i)=>`<div class="row"><input data-i="${i}" data-k="nombre" value="${esc(s.nombre)}"><input data-i="${i}" data-k="pct" type="number" value="${s.pct}" style="max-width:110px"><button class="btn bad sm" data-q="${i}" style="max-width:50px">×</button></div>`).join('')}</div><br><button class="btn sec sm" id="sadd">+ Socio</button></div>
  <div class="card"><button class="btn" id="g">Guardar ajustes</button> <span class="mu">v0.1</span></div>`;
  $('#sadd').onclick=()=>{ c.socios.push({nombre:'',pct:0}); vAjustes(); };
  m.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{ c.socios.splice(+b.dataset.q,1); vAjustes(); });
  $('#g').onclick=async()=>{ c.equipo=$('#eq').value.trim(); c.tasas={USD:+$('#tu').value||0,EUR:+$('#te').value||0};
    m.querySelectorAll('#soc [data-k]').forEach(i=>{ c.socios[+i.dataset.i][i.dataset.k]= i.dataset.k==='pct'?+i.value:i.value.trim(); });
    const t=c.socios.reduce((a,s)=>a+s.pct,0); if (t>100) return alert('Los porcentajes suman más de 100.');
    await DB.set('cfg',c); toast('Ajustes guardados'); pintar(); };
}

iniciar();
