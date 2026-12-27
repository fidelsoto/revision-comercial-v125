'use strict'
const $=s=>document.querySelector(s),esc=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
let en=location.search.includes('en'),filter=0,query='',zoom=false,choice='',idx=-1,mode=0,trial=0,groupView=''
const t=(a,b)=>en?b:a,fmt=(a,n=1)=>Number(a).toLocaleString(en?'en-US':'es-DO',{minimumFractionDigits:n,maximumFractionDigits:n}),pct=a=>fmt(a,2)+' %'
const modes=()=>t(['Automático','Subgrupo vertical','Subgrupo horizontal','Marca vertical','Marca horizontal'],['Automatic','Vertical subgroup','Horizontal subgroup','Vertical brand','Horizontal brand'])
const name=(k)=>esc(plans[k].title),count=p=>Object.keys(p.c).length
const href=(k,m=0,j=0)=>'#p/'+(k+1)+'/'+m+'/'+j
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const total=p=>p.m.filter(a=>a[0].ok).length
const preferred=arr=>arr.findIndex(x=>x.ok&&!x.inv&&!x.mis)
const has=(p,k)=>p.c[k]?.[4]
const marker=(cls,s)=>'<span class="pill '+cls+'">'+s+'</span>'
const foot=()=>'<footer><span>Bethley Analytics · V204 · '+t('Informe final de investigación','Final research report')+'</span><a href="#inicio">'+t('Volver al inicio','Back to overview')+' ↑</a></footer>'
const labels=()=>t(['Todas','Sin ampliar en los cinco modos','Con ampliaciones','Referencia'],['All','All five pass as installed','With expansions','Reference'])
const legend=()=>'<div class="tags">'+marker('pass',t('Cumple con los cuerpos actuales','Passes as installed'))+marker('more',t('Total de cuerpos de una opción válida','Total bays in a passing option'))+marker('ref',t('Fuera del estudio de ampliación','Outside expansion study'))+'</div>'
const photo=(k,lazy=true)=>'<img '+(lazy?'loading="lazy"':'')+' alt="" src="img/'+k+'.png">'
function thumb(p){
 const keys=[...new Set(p.m[0][0].p.map(r=>r[0]))].filter(k=>has(p,k))
 return '<span class="thumb" aria-hidden="true">'+(keys.length?[0,.4,.8].map(i=>photo(keys[Math.floor(i*keys.length)])).join(''):[.6,1,.8].map(x=>'<i style="height:'+x*100+'%"></i>').join(''))+'</span>'
}
function grid(){
 let visible=0
 const items=plans.map((p,k)=>{
  if(filter&&filter!==(p.ref?3:total(p)===5?1:2)||!normalize(p.title).includes(normalize(query)))return ''
  visible++
  return '<div class="entry"><a class="name" href="'+href(k)+'">'+thumb(p)+'<span>'+name(k)+'<small>'+p.m[0][0].b.length+t(' cuerpos · ',' bays · ')+count(p)+' SKU</small></span></a>'+p.m.map((arr,m)=>{
    const x=arr[0],y=arr.find(a=>a.ok),status=p.ref?'ref':x.ok?'pass':'more'
    const txt=p.ref?t('Referencia','Reference'):x.ok?t('Cumple','Pass')+(x.inv||x.mis?' *':''):y.b.length+t(' cuerpos',' bays')
    return '<a class="cell '+status+'" href="'+href(k,m)+'" aria-label="'+name(k)+' · '+modes()[m]+' · '+txt+'"><em>'+modes()[m]+'</em>'+txt+' ↗</a>'
  }).join('')+'</div>'
 }).join('')
 $('#grid').innerHTML='<div class="entry head"><span>'+t('Planograma','Planogram')+' · '+visible+'</span>'+modes().map(x=>'<span>'+x+'</span>').join('')+'</div>'+ (items||'<p style="padding:20px">'+t('No hay coincidencias.','No matches.')+'</p>')
}
function bay(p,x,b,hero=false){
 const width=x.b[b-1],offset={},colors=['#466f92','#8b6650','#4e6486','#476f66','#866693','#965664','#327885','#6c7657']
 const max=Math.max(2030,...x.p.map(([k,n,l,u,w,y])=>{const a=x.s.find(v=>v[0]===n&&v[1]===l);return a[2]+a[3]+y})),h=max+135
 let v='<svg class="bay" viewBox="0 0 '+width+' '+h+'" role="group" aria-label="'+t('Cuerpo ','Bay ')+b+'"><rect y="116" width="'+width+'" height="'+max+'" fill="#0d283d"/><text x="'+width/2+'" y="78" text-anchor="middle" font-size="71" fill="#d7edf9" font-weight="650">C'+b+'</text>'
 for(const [n,l,e,d] of x.s)if(b===n){const top=h-e-d;offset[l]=top;v+='<rect x="0" y="'+top+'" width="'+width+'" height="'+d+'" fill="#678094"/><path stroke="#deecf7" stroke-width="7" d="M0 '+top+'H'+width+'"/>'}
 for(const [k,n,l,u,w,y,front,stack] of x.p)if(b===n){
   const title=esc(k+' · '+p.c[k][0]+' · '+front+t(' frentes',' facings'))
   v+='<g transform="translate('+u+' '+(offset[l]-y)+')" '+(hero?'':'class="item" data-key="'+k+'" tabindex="0" role="button" aria-label="'+title+'"')+'><title>'+title+'</title>'
   if(has(p,k)){
     for(let j=0;j<front;j++)for(let z=0;z<stack;z++)v+='<image href="img/'+k+'.png" x="'+j*w/front+'" y="'+z*y/stack+'" width="'+w/front+'" height="'+y/stack+'" preserveAspectRatio="none"/>'
   }else{
     v+='<rect x="1" y="1" width="'+(w-2)+'" height="'+(y-2)+'" rx="7" fill="'+colors[+k%8]+'" stroke="#bcd1e2" stroke-width="4"/>'
     for(let j=1;j<front;j++)v+='<path d="M'+j*w/front+' 0v'+y+'" stroke="#ffffff55" stroke-width="4"/>'
     const r=y>w*1.25
     v+='<text transform="translate('+w/2+' '+y/2+') rotate('+(r?-90:0)+')" text-anchor="middle" dominant-baseline="central" fill="white" font-size="'+Math.min(59,(r?y:w)*.3,(r?w:y)*.65)+'">'+k+'</text>'
   }
   v+='<rect class="edge" fill="transparent" width="'+w+'" height="'+y+'"/></g>'
 }
 return v+'</svg>'
}
function home(){
 const p=plans[10],x=p.m[1][0]
 return '<div class="hero"><div class="wrap"><div><div class="eyebrow">'+t('Informe final · Planogramas · V204','Final report · Planograms · V204')+'</div><h1>'+t('¿Qué cabe en cada góndola?','What fits on each fixture?')+'</h1><p>'+t('Comparamos 19 planogramas en cinco modalidades. Para cada caso puedes ver los productos, la demanda cubierta y qué cambia al agregar cuerpos.','We compared 19 planograms in five modes. Explore each layout, its demand coverage and the effect of adding bays.')+'</p><a class="cta" href="#casos">'+t('Explorar las 95 configuraciones','Explore all 95 configurations')+' ↓</a></div><figure><a href="'+href(10,1)+'" style="display:grid;grid-template-columns:repeat(5,1fr);gap:3px" aria-label="'+t('Ver Refrescos','View soft drinks')+'">'+x.b.map((_,i)=>bay(p,x,i+1,true)).join('')+'</a><figcaption><a href="'+href(10,1)+'">'+t('Refrescos · Subgrupo vertical · 5 cuerpos','Soft drinks · Vertical subgroup · 5 bays')+' ↗</a></figcaption></figure></div></div>'+
 '<main class="wrap"><div class="summary"><div class="run" aria-hidden="true"><i></i><i></i><i></i></div><div class="stats">'+
 [[39,'oktext',t('Cumplen con el espacio actual','Pass as installed'),t('12 automáticas y 27 comerciales.','12 automatic and 27 commercial configurations.')],[46,'bluetext',t('Cumplen al ampliar','Pass with more bays'),t('Se verificó una distribución con más cuerpos.','A layout with extra bays was verified.')],[10,'reftext',t('En revisión de catálogo','Under catalog review'),t('Vinos y Aguas quedan como referencia.','Wine and water are shown for reference.')]].map(([n,c,a,b])=>'<div><b class="'+c+'">'+n+'</b><span>'+a+'</span><p>'+b+'</p></div>').join('')+'</div><div class="note"><b>'+t('Las 85 configuraciones evaluadas tienen una opción viable.','All 85 configurations in scope have a feasible option.')+'</b> '+t('En Automático se evalúa el servicio. Si además se exige que no haya inversiones ni desalineaciones medibles, cinco casos de Refrescos pasan al grupo de ampliación. El reparto cambia a 34 y 51.','Automatic is graded on service. Requiring no measurable size inversions or misalignments as well shifts five soft drink cases into the expansion group, changing the split to 34 and 51.')+'</div><p class="small">'+t('Simulaciones con datos de producción guardados. Cada modalidad se probó por separado. Las alternativas indican cantidades comprobadas, sin garantizar el mínimo de cuerpos ni su disponibilidad en tienda.','Simulations on saved production inputs. Each mode was tested independently. Alternatives show verified counts. Minimum bay counts and store availability are unconfirmed.')+'</p></div>'+
 '<section id="casos"><div class="bar"><h2>'+t('Resultados por planograma','Results by planogram')+'</h2><input type="search" id="search" value="'+esc(query)+'" placeholder="'+t('Buscar planograma','Find planogram')+'" aria-label="'+t('Buscar planograma','Find planogram')+'"></div>'+legend()+'<p class="small">'+t('Selecciona una modalidad para ver la góndola y comparar alternativas. Un cuerpo es un módulo de estantería.','Select a mode to inspect its layout and compare options. A bay is one shelving module.')+'</p><div class="filter">'+labels().map((a,j)=>'<button data-filter="'+j+'" class="'+(filter===j?'on':'')+'">'+a+'</button>').join('')+'</div><div class="grid" id="grid"></div><p class="small">* '+t('Cubre el día de ventas y tiene dos desalineaciones de variedades en Automático. La alternativa de cinco cuerpos corrige ambas.','Automatic covers a day with two variety misalignments. Both are resolved with five bays.')+'</p></section>'+findings()+foot()+'</main>'
}

function findings(){
 const text=[
 [t('¿Cómo se midió el servicio?','How was service measured?'),t('Cada SKU colocado debe admitir como mínimo una caja. La caja puede repartirse entre niveles consecutivos del mismo cuerpo cuando la regla lo permite. Se exige todo el surtido sin dispersión y capacidad para un día de ventas por SKU. La cobertura suma las unidades útiles hasta el objetivo individual. Los excedentes de un producto no compensan el déficit de otro. AX identifica productos de alta importancia y demanda estable.','Each displayed SKU must fit at least a case. Where permitted, a case can span consecutive levels in one bay. Service requires all SKUs in connected blocks and capacity for one day per SKU. Coverage counts useful units up to each individual target. Surplus for one product cannot offset shortages for another. AX identifies high-importance products with stable demand.')],
 [t('¿Qué significa cumplir el orden comercial?','What qualifies as commercial order?'),t('Se comprueba el criterio elegido y se conserva el otro como secundario. Los bloques deben ser continuos, respetar la orientación y ocupar todos los niveles. La rectangularidad mínima es de 95 % para el bloque principal y 85 % para el secundario. Se revisan tamaños de menor a mayor de arriba abajo dentro de cada familia y la alineación de las variedades comparables. En Automático se informa el orden por separado.','The selected grouping is primary and the other is secondary. Blocks must be continuous, respect orientation and occupy every shelf. Rectangularity must reach 95% for primary blocks and 85% for secondary blocks. Smaller sizes should be above larger ones within a family, and comparable variants should align. Automatic reports these observations separately.')],
 [t('¿Qué podemos confirmar con las fotos y el catálogo?','What can photos and the catalog confirm?'),t('Hay 229 fotos para 604 SKU distintos. Los 375 restantes se representan con códigos y dimensiones registradas. Los colores solo permiten distinguirlos. Una foto puede repetirse por cada frente. Cuando faltan tamaños o pares de variedades, cero incidencias detectadas no garantiza la simetría. En Aceites Auto Vertical no hay pares comparables. En los dos planogramas mixtos de detergentes hay cuatro por modalidad comercial ampliada.','There are 229 photos for 604 distinct SKUs. The remaining 375 use codes and recorded dimensions. Colors only distinguish products. Photos repeat for each facing. Without sizes or variant pairs, zero findings cannot guarantee symmetry. Aceites Auto Vertical has no comparable pairs. Both mixed detergent plans have four per expanded commercial mode.')],
 [t('¿Cómo se probaron las ampliaciones?','How were expansions tested?'),t('Se evaluaron 101 alternativas adicionales. Se mantuvieron los grupos de los cuerpos y se permitieron hasta siete niveles por cuerpo, con 2 cm de manipulación en los ajustes y la parte superior abierta. Se comprobaron la capacidad de caja, la demanda y la aplicación al mueble completo. En los últimos once casos se calcularon columnas y se reutilizaron posiciones de ensayos por sección. Los tiempos de esos once casos no representan una generación desde cero y se omiten.','We evaluated 101 additional layouts. Bay groups remained fixed, with up to seven levels per bay, 2 cm of clearance for shelf adjustments and an open top. Case capacity, demand and application to the full fixture were checked. The final eleven layouts combine calculated columns and positions from section trials. End-to-end runtimes for those eleven are unavailable and omitted.')],
 [t('¿Qué falta antes de aplicarlo en tienda?','What remains before in-store use?'),t('Confirmar espacio, bandejas disponibles, altura de techo y medidas de envases. Revisar especialmente los catálogos de Vinos y Aguas. Integrar la búsqueda por sección en el optimizador y repetir la generación completa. Este informe documenta la viabilidad de las propuestas. Los planogramas guardados siguen intactos.','Confirm floor space, available shelves, ceiling height and package dimensions. Review the wine and water catalogs in particular. Integrate section search and repeat end-to-end generation. This report documents feasibility. Saved planograms remain unchanged.')]
 ]
 return '<section id="criterios"><h2>'+t('Qué aprendimos','What we learned')+'</h2><div class="details-grid"><article class="panel"><h3>'+t('El ancho limita la cobertura','Width limits coverage')+'</h3><p>'+t('Con los tres grupos separados, los dos casos mixtos de detergentes requieren al menos diez cuerpos incluso en un cálculo ideal con siete niveles. Tienen tres y seis. En Aceites Auto Vertical, el grupo de aceites para cocinar necesita al menos dos cuerpos y tiene uno.','Even with seven ideal levels and three separate groups, both mixed detergent fixtures require at least ten bays. They have three and six. The cooking oil group in Aceites Auto Vertical has one bay and requires at least two.')+'</p></article><article class="panel"><h3>'+t('La búsqueda por secciones ayudó','Section planning helped')+'</h3><p>'+t('Se encontraron opciones para las once configuraciones pendientes de detergentes y aceites. Cubren el día de ventas y el 100 % de la demanda AX, sin exclusiones ni dispersión. La ocupación quedó entre 95,76 % y 97,82 %.','We found options for the eleven outstanding detergent and oil configurations. They cover a full day and 100% of AX demand with no omissions or disconnected SKUs. Occupancy ranged from 95.76% to 97.82%.')+'</p></article></div><h3>'+t('Criterios y alcance','Criteria and scope')+'</h3>'+text.map(([a,b])=>'<details><summary>'+a+'</summary><p>'+b+'</p></details>').join('')+'</section>'
}
function titleOf(x,j){
 return (!j?t('Actual','Original'):t('Prueba ','Trial ')+j)+' · '+x.b.length+t(' cuerpos',' bays')
}
function status(x,m,j){
 return !x.ok?marker('caution',t('En revisión','Review')):marker(j?'more':'pass',t('Cumple','Pass')+(!m&&(x.inv||x.mis)?' *':''))
}
function why(x,m,j){
 const notes=[]
 if(x.missing)notes.push(x.missing+t(' SKU sin colocar',' missing SKUs'))
 if(x.below)notes.push(x.below+t(' SKU por debajo de un día',' SKUs below one day'))
 if(x.inv)notes.push(x.inv+t(' inversiones de tamaño',' size inversions'))
 if(x.mis)notes.push(x.mis+t(' desalineaciones',' misalignments'))
 if(x.disp)notes.push(x.disp+t(' SKU dispersos',' disconnected SKUs'))
 if(m&&!x.vis){
   if(x.primary<95||x.secondary<85)notes.push(t('rectangularidad insuficiente','insufficient rectangularity'))
   if(x.gaps||x.empty)notes.push(t('niveles sin cubrir','uncovered levels'))
   if(x.breaks)notes.push(t('bloques interrumpidos','interrupted blocks'))
   if(x.cross)notes.push(t('conflictos de orientación','orientation conflicts'))
 }
 if(j&&x.loss)notes.push(x.loss+t(' SKU pierden cobertura útil',' SKUs lose useful coverage'))
 return notes.join(' · ')||t('Todo el surtido cubre el día de ventas. No se detectaron inversiones ni desalineaciones entre productos comparables.','All products cover one day. No size inversions or misalignments were detected among comparable products.')
}
function comparison(opts){
 const headers=[t('Distribución','Layout'),t('Resultado','Result'),t('Demanda','Demand'),'AX',t('Ocupación','Occupancy'),t('Colocados','Placed'),t('Bajo el día','Below one day'),t('Inversiones','Inversions'),t('Desalineaciones','Misalignments')]
 return '<div class="list scroller"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+opts.map((x,j)=>'<tr class="'+(trial===j?'chosen':'')+'"><td><a href="'+href(idx,mode,j)+'">'+titleOf(x,j)+' ↗</a></td><td>'+status(x,mode,j)+'</td><td>'+pct(x.dem)+'</td><td>'+pct(x.dax)+'</td><td>'+pct(x.occ)+'</td><td>'+x.placed+' / '+count(plans[idx])+'</td><td>'+x.below+'</td><td>'+x.inv+'</td><td>'+x.mis+'</td></tr>').join('')+'</tbody></table></div>'
}
function measures(items){return '<div class="statline">'+items.map(([label,val])=>'<div><small>'+label+'</small><b>'+val+'</b></div>').join('')+'</div>'}
function results(x){
 const rows=[
 [t('Bandejas','Shelves'),x.s.length],[t('SKU excluidos','Excluded SKUs'),x.missing],[t('SKU dispersos','Disconnected SKUs'),x.disp],[t('Bajo una caja','Below a case'),x.cases],[t('Inversiones de tamaño','Size inversions'),x.inv],[t('Variedades desalineadas','Misalignments'),x.mis],[t('Pares comparables','Comparable pairs'),x.pairs],[t('Conflictos de tamaño','Size conflicts'),x.conflicts]]
 if(mode)rows.unshift([t('Bloque principal','Primary block'),pct(x.primary)],[t('Bloque secundario','Secondary block'),pct(x.secondary)])
 return '<h3>'+t('Control de la distribución','Layout checks')+'</h3>'+measures(rows)+'<p class="small">'+(x.pairs?t('La simetría se evalúa únicamente en los pares comparables.','Symmetry is only checked for comparable pairs.'):t('Sin pares comparables, la simetría queda sin verificar.','No comparable pairs. Symmetry is unverified.'))+' '+(x.conflicts?t('Hay discrepancias entre el tamaño comercial y las medidas físicas. Conviene revisar los datos.','Commercial sizes and physical dimensions disagree. Review the catalog.'):'')+'</p><p class="small">'+(x.v204?t('V204 · Distribución compuesta y validada por secciones.','V204 · Layout assembled and validated by section.'):t('Tiempo de simulación local','Local simulation time')+' · '+fmt(x.sec,2)+' s'+(x.stop?t(' · Se alcanzó un límite de búsqueda.',' · A search limit was reached.') :''))+'</p>'
}
function inventory(p,x){
 const sums={}
 for(const [k,,,,,,n,,q] of x.p){sums[k]??=[0,0];sums[k][0]+=n;sums[k][1]+=q}
 const rank=k=>!sums[k]?0:x.short.includes(k)?1:2
 return '<details id="inventory"><summary>'+t('Revisar los productos','Review products')+' · '+count(p)+' SKU</summary><p class="small">'+t('Se muestran primero las exclusiones y los déficits. Selecciona un producto colocado para localizarlo.','Omissions and shortfalls come first. Select a placed product to locate it.')+'</p><div class="sku-list list"><table><thead><tr><th>'+t('Producto','Product')+'</th><th>'+t('Frentes','Facings')+'</th><th>'+t('Capacidad','Capacity')+'</th><th>'+t('Unidades por caja','Units per case')+'</th><th>'+t('Cobertura','Coverage')+'</th></tr></thead><tbody>'+Object.keys(p.c).sort((a,b)=>rank(a)-rank(b)).map(k=>{
 const [label,c]=p.c[k],a=sums[k]
 return '<tr><td>'+(a?'<button data-find="'+k+'">':'')+esc(k+' · '+label)+(a?'</button>':'')+'</td><td>'+(a?.[0]||0)+'</td><td>'+(a?.[1]||0)+'</td><td>'+c+'</td><td>'+[marker('caution',t('Excluido','Excluded')),marker('caution',t('Menos de un día','Below one day')),marker('pass',t('Cubierto','Covered'))][rank(k)]+'</td></tr>'
 }).join('')+'</tbody></table></div></details>'
}

function detail(){
 const p=plans[idx],opts=p.m[mode],x=opts[trial],best=preferred(opts)
 const desc=p.ref?t('Referencia de catálogo. Se conserva la distribución original de la simulación. No se ensayaron ampliaciones.','Catalog reference. The original simulation is shown. No expansions were tested.'):best===0?t('La configuración actual cumple los criterios medidos.','The original layout meets the measured criteria.'):t('La opción verificada usa ','The verified option uses ')+opts[best].b.length+t(' cuerpos en total. ',' bays in total. ')+(mode===0&&opts[0].ok?t('El original ya cubre la demanda. La ampliación mejora el orden visual.','The original covers demand. Extra bays improve visual order.'):'')
 const countPhotos=Object.values(p.c).filter(a=>a[4]).length
 return '<main class="wrap detail"><a href="#casos">← '+t('Todos los planogramas','All planograms')+'</a><h1>'+name(idx)+'</h1><p class="muted">'+count(p)+' SKU · '+countPhotos+t(' con foto · ',' with photos · ')+opts[0].b.length+t(' cuerpos originales',' original bays')+'</p><nav class="tabs">'+modes().map((label,m)=>'<a class="'+(mode===m?'on':'')+'" href="'+href(idx,m)+'">'+label+'</a>').join('')+'</nav><p>'+desc+'</p>'+
 (opts.length>1?'<div class="small">'+t('Selecciona una fila para ver la distribución.','Choose a layout in the first column to inspect it.')+'</div>'+comparison(opts):'')+
 '<section class="panel" id="display"><div class="bar"><h3>'+titleOf(x,trial)+'</h3>'+status(x,mode,trial)+'</div>'+
 (trial?'<p class="small">'+t('Cuerpos añadidos','Extra bays')+' · '+Object.entries(x.changes).map(([k,n])=>esc(k)+' +'+n).join(' · ')+'</p>':'')+
 measures([[t('Demanda','Demand'),pct(x.dem)],[t('Demanda AX','AX demand'),pct(x.dax)],[t('Ocupación','Occupancy'),pct(x.occ)],[t('SKU colocados','SKUs placed'),x.placed+' / '+count(p)],[t('Bajo el día','Below one day'),x.below]])+
 '<div class="note '+(!x.ok||x.mis||x.inv?'warn':'')+'">'+why(x,mode,trial)+'</div><div class="bar"><div class="tools"><button data-zoom>'+t('Ampliar vista','Enlarge view')+'</button><button data-group="3">'+t('Por subgrupo','By subgroup')+'</button><button data-group="2">'+t('Por marca','By brand')+'</button></div>'+
 (best>0?'<a class="link" href="'+href(idx,mode,trial===best?0:best)+'">'+(trial===best?t('Ver original','View original'):t('Ver opción verificada','View verified option'))+' ↗</a>':'')+
 '</div><div id="inspect" class="inspect" style="margin-top:12px" aria-live="polite"></div><div class="deck">'+x.b.map((_,j)=>bay(p,x,j+1)).join('')+'</div><p class="small">'+t('Los cuerpos se leen de izquierda a derecha. Los recuadros con código identifican productos sin foto. Las imágenes se ajustan a las medidas registradas.','Read bays from left to right. Coded blocks represent products without photos. Images are fitted to recorded dimensions.')+'</p>'+results(x)+'</section>'+
 inventory(p,x)+'<details><summary>'+t('Altura de las bandejas y ancho libre','Shelf height and free width')+'</summary><p class="small">'+t('Altura desde el suelo hasta la superficie de apoyo. El ancho libre suma los huecos de cada nivel.','Height from floor to shelf surface. Free width adds up gaps on each level.')+'</p><div class="list scroller sku-list"><table><thead><tr>'+t(['Cuerpo','Nivel','Altura','Ancho libre'],['Bay','Level','Height','Free width']).map(l=>'<th>'+l+'</th>').join('')+'</tr></thead><tbody>'+x.s.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(([b,l,e,d])=>'<tr><td>C'+b+'</td><td>'+l+'</td><td>'+fmt((e+d)/10)+' cm</td><td>'+fmt((x.b[b-1]-x.p.reduce((n,r)=>n+(r[1]===b&&r[2]===l?r[4]:0),0))/10)+' cm</td></tr>').join('')+'</tbody></table></div></details><div class="pager"><a href="'+href((idx+18)%19,mode)+'">← '+name((idx+18)%19)+'</a><a href="'+href((idx+1)%19,mode)+'">'+name((idx+1)%19)+' →</a></div>'+foot()+'</main>'
}
function select(key=''){
 choice=key
 const p=plans[idx],x=p.m[mode][trial],a=p.c[key]
 const match=k=>groupView?p.c[k][groupView]===a[groupView]:k===key
 document.querySelectorAll('.item').forEach(el=>{
  el.classList.toggle('hit',!!a&&match(el.dataset.key))
  el.classList.toggle('fade',!!a&&!match(el.dataset.key))
 })
 document.querySelectorAll('[data-group]').forEach(el=>el.classList.toggle('on',el.dataset.group===groupView))
 if(!a){$('#inspect').textContent=groupView?t('Toca un producto para destacar su grupo.','Tap a product to highlight its group.'):t('Toca un producto para ver su nombre, frentes y capacidad.','Tap a product to see its name, facings and capacity.');return}
 const rows=x.p.filter(r=>match(r[0]))
 $('#inspect').innerHTML=(a[4]?photo(key,false):'')+'<div><b>'+esc(groupView?a[groupView]:key+' · '+a[0])+'</b>'+esc(groupView?new Set(rows.map(r=>r[0])).size+' SKU':a[2]+' · '+a[3])+' · '+rows.reduce((a,r)=>a+r[6],0)+t(' frentes · ',' facings · ')+rows.reduce((a,r)=>a+r[8],0)+t(' unidades · ',' units · ')+[...new Set(rows.map(r=>'C'+r[1]))].join(', ')+'</div><button data-clear aria-label="'+t('Limpiar selección','Clear selection')+'">×</button>'
}
function sizeDeck(){
 const deck=$('.deck');if(!deck)return
 const n=plans[idx].m[mode][trial].b.length,w=deck.clientWidth
 const cols=zoom?w>750?2:1:w>1050?6:w>760?4:w>500?3:2
 deck.style.gridTemplateColumns='repeat('+Math.ceil(n/Math.ceil(n/cols))+',minmax(0,1fr))'
 $('[data-zoom]').textContent=zoom?t('Vista general','Overview'):t('Ampliar vista','Enlarge view')
}
function draw(keep=false){
 const old=window.scrollY,hash=location.hash,parts=hash.split('/')
 idx=parts[0]==='#p'&&plans[+parts[1]-1]?+parts[1]-1:-1
 mode=idx>=0&&plans[idx].m[+parts[2]]?+parts[2]:0
 trial=idx>=0&&plans[idx].m[mode][+parts[3]]?+parts[3]:0
 document.documentElement.lang=en?'en':'es'
 document.title='Bethley · '+(idx<0?t('Informe final de planogramas','Final planogram report'):plans[idx].title)+' · V204'
 $('#top').innerHTML='<div class="wrap"><a href="#inicio" class="logo"><i></i>Bethley</a><nav><a href="#casos">'+t('Planogramas','Planograms')+'</a><a href="#criterios">'+t('Criterios','Criteria')+'</a><button class="lang">'+t('English','Español')+'</button></nav></div>'
 $('#app').innerHTML=idx<0?home():detail()
 if(idx<0)grid()
 else{groupView='';select();sizeDeck()}
 if(keep)window.scrollTo(0,old)
 else if(idx<0&&['#casos','#criterios'].includes(hash))$(hash).scrollIntoView()
 else window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,.item')
 if(!el)return
 const d=el.dataset
 if(el.matches('.lang')){en=!en;history.replaceState(null,'',location.pathname+(en?'?en':'')+location.hash);draw(true)}
 if(d.filter!==undefined){filter=+d.filter;document.querySelectorAll('[data-filter]').forEach(a=>a.classList.toggle('on',a===el));grid()}
 if(d.key)select(choice===d.key?'':d.key)
 if(d.find){groupView='';select(d.find);$('#inspect').scrollIntoView({block:'start'})}
 if(d.clear!==undefined)select()
 if(d.zoom!==undefined){zoom=!zoom;sizeDeck()}
 if(d.group){groupView=groupView===d.group?'':d.group;select(choice)}
})
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;grid()}})
document.addEventListener('keydown',e=>{if(e.target.matches('.item')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}})
window.addEventListener('hashchange',()=>draw())
window.addEventListener('resize',sizeDeck)
draw()