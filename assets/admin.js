/* Panel privado: no expone registros sin cookie HttpOnly firmada del servidor. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const cols={
  donations:[['id','Folio'],['created_at','Fecha'],['category','Área'],['method','Modalidad'],['name','Nombre'],['email','Correo'],['phone','Teléfono'],['amount_cents','MXN (centavos)'],['status','Estado'],['message','Detalles']],
  reports:[['id','Folio'],['created_at','Fecha registro'],['risk_type','Riesgo'],['zone','Zona'],['observed_on','Fecha observada'],['details','Descripción'],['reference','Referencia'],['contact_name','Nombre'],['contact_email','Correo'],['status','Estado']],
  hotel:[['id','Folio'],['created_at','Fecha registro'],['owner_name','Responsable'],['owner_email','Correo'],['owner_phone','Teléfono'],['dog_name','Perro'],['dog_size','Tamaño'],['check_in','Entrada'],['check_out','Salida'],['notes','Notas'],['status','Estado']]
 };
 let current='donations';
 async function api(path,method='GET',data){
   const res=await fetch(path,{method,credentials:'same-origin',headers:method==='GET'?undefined:{'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined});
   const result=await res.json().catch(()=>({}));
   if(!res.ok)throw new Error(result.error||'Error al consultar.');
   return result;
 }
 async function load(type=current){
  current=type;
  $('adminStatus').textContent='Cargando registros…';
  try{
    const data=await api('/api/admin/records?type='+encodeURIComponent(type));
    $('adminLoginBox').hidden=true;$('adminPanel').hidden=false;
    const headings=$('adminColumns');headings.replaceChildren();
    const tr=document.createElement('tr');for(const [key,label] of cols[type]){const th=document.createElement('th');th.scope='col';th.textContent=label;tr.append(th);}headings.append(tr);
    const rows=$('adminRows');rows.replaceChildren();
    for(const entry of data.rows){const row=document.createElement('tr');for(const [key] of cols[type]){const td=document.createElement('td');let value=entry[key];if(key==='amount_cents'&&value!==null&&value!==undefined)value='$'+(value/100).toFixed(2);td.textContent=value===null||value===undefined?'—':String(value);row.append(td);}rows.append(row);}
    $('adminStatus').textContent=data.count+' registro(s). Mostrando hasta los 100 más recientes. Datos exclusivos del equipo autorizado.';
  }catch(e){
    $('adminStatus').textContent=e.message;
    if(e.message.includes('sesión')){$('adminLoginBox').hidden=false;$('adminPanel').hidden=true;}
  }
 }
 $('adminLoginForm').addEventListener('submit',async e=>{
   e.preventDefault();$('adminLoginFeedback').textContent='Comprobando…';
   try{await api('/api/admin/login','POST',{password:$('adminPassword').value});$('adminPassword').value='';$('adminLoginFeedback').textContent='';await load();}
   catch(err){$('adminLoginFeedback').textContent=err.message;}
 });
 document.querySelectorAll('[data-admin-table]').forEach(el=>el.addEventListener('click',()=>load(el.dataset.adminTable)));
 $('adminRefresh').addEventListener('click',()=>load());
 $('adminLogout').addEventListener('click',async()=>{await api('/api/admin/logout','POST',{});$('adminLoginBox').hidden=false;$('adminPanel').hidden=true;});
 load();
})();
