/* Registro REST real contra servidor.py/SQLite local. Nunca envía datos a autoridades. */
(()=>{
  'use strict';
  const $ = id => document.getElementById(id);
  const report = $('reportForm');
  const hotel = $('hotelForm');
  if(!report && !hotel) return;
  const note = (el,message,error=false) => {
    if(!el)return;
    el.textContent=message;
    el.classList.toggle('text-danger',error);
  };
  async function post(url,data){
    const res=await fetch(url,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    const json=await res.json().catch(()=>({}));
    if(!res.ok) throw new Error(json.error||'No se pudo guardar el registro.');
    return json;
  }
  async function submit(form,url,fields,feedback){
    const submit=form.querySelector('[type="submit"]');
    submit.disabled=true;
    note(feedback,'Guardando tu información en la base local…');
    try{
      const result=await post(url,fields);
      note(feedback,`Registro guardado. Folio: ${result.id}. ${result.warning||'Puedes consultarlo en la administración.'}`);
      form.reset(); form.classList.remove('was-validated');
      return result;
    }catch(e){
      note(feedback,e instanceof TypeError?'No hay conexión con el servidor de registros. Inicia servidor.py, no Live Server.':e.message,true);
      return null;
    }finally{submit.disabled=false;}
  }
  if(report){
    const details=$('reportDetails');
    const count=$('reportChars');
    const when=$('reportWhen');
    if(when)when.max=new Date().toISOString().slice(0,10);
    details?.addEventListener('input',()=>{if(count)count.textContent=details.value.length+' / 700';});
    report.addEventListener('submit',async e=>{
      e.preventDefault(); report.classList.add('was-validated');
      if(!report.checkValidity())return note($('reportFeedback'),'Revisa los campos obligatorios y autoriza el registro local.',true);
      if(details.value.trim().length<25)return note($('reportFeedback'),'Describe lo sucedido con al menos 25 caracteres.',true);
      if(when.value>new Date().toISOString().slice(0,10))return note($('reportFeedback'),'La fecha no puede ser futura.',true);
      const data={
        risk_type:$('reportType').value,zone:$('reportZone').value,observed_on:when.value,
        reference:$('reportReference').value, details:details.value,
        contact_name:$('reportContactName').value, contact_email:$('reportContactEmail').value,
        consent:$('reportConsent').checked
      };
      await submit(report,'/api/reports',data,$('reportFeedback'));
      if(count)count.textContent='0 / 700';
    });
    report.addEventListener('reset',()=>{setTimeout(()=>{report.classList.remove('was-validated');if(count)count.textContent='0 / 700';},0)});
  }
  if(hotel){
    const a=$('checkIn'),b=$('checkOut'),today=new Date().toISOString().slice(0,10);
    a.min=today;b.min=today;
    a.addEventListener('change',()=>{b.min=a.value||today;if(b.value&&b.value<a.value)b.value='';});
    hotel.addEventListener('submit',async e=>{
      e.preventDefault();hotel.classList.add('was-validated');
      if(!hotel.checkValidity())return note($('hotelFeedback'),'Completa los campos obligatorios y acepta el registro.',true);
      if(b.value<=a.value)return note($('hotelFeedback'),'La salida debe ser posterior a la entrada.',true);
      await submit(hotel,'/api/hotel',{
        owner_name:$('hotelOwnerName').value,owner_email:$('hotelOwnerEmail').value,
        owner_phone:$('hotelOwnerPhone').value,dog_name:$('dogName').value,dog_size:$('dogSize').value,
        check_in:a.value,check_out:b.value,notes:$('hotelNotes').value,consent:$('hotelConsent').checked
      },$('hotelFeedback'));
    });
  }
})();
