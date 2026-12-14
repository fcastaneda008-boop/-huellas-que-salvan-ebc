/* Donaciones: registra intención en SQLite; tarjeta solo en Stripe Checkout externo configurado. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const form=$('donationForm'); if(!form)return;
 const kind=$('donationKind'),method=$('donationMethod'),amount=$('donationAmount');
 const amountWrap=$('donationAmountWrap'), paymentNote=$('donationPaymentNote');
 const submitButton=$('donationSubmit'), feedback=$('donationFeedback');
 const params=new URLSearchParams(location.search);
 const type=params.get('tipo');
 if(['alimento','medicinas','voluntariado'].includes(type))kind.value=type;
 if(type==='voluntariado')method.value='voluntariado';
 function reflect(){
   const card=method.value==='tarjeta';
   amountWrap.hidden=!card;paymentNote.hidden=!card;
   amount.required=card;
   submitButton.textContent=card?'Registrar apoyo y continuar a pago seguro →':'Registrar mi apoyo →';
 }
 method.addEventListener('change',reflect);
 kind.addEventListener('change',()=>{if(kind.value==='voluntariado'&&method.value==='especie')method.value='voluntariado';reflect();});
 reflect();
 if(params.get('cancelado')==='1')feedback.textContent='El pago se canceló. No se realizó ningún cobro.';
 fetch('/api/health').then(r=>r.json()).then(j=>{
   $('donationBackendStatus').textContent=j.ok
     ? '✓ Servidor conectado · Base de datos SQLite disponible' + (j.payments_enabled?' · Tarjeta: '+j.payments_mode:' · Pagos con tarjeta aún no configurados')
     : 'No está disponible el servidor de registros.';
 }).catch(()=>{$('donationBackendStatus').textContent='No se pudo conectar con el servidor. Abre el sitio desde http://127.0.0.1:8787/ después de iniciar servidor.py.';});
 form.addEventListener('submit',async e=>{
   e.preventDefault();form.classList.add('was-validated');
   if(!form.checkValidity()) {feedback.textContent='Completa los campos requeridos y acepta el registro.';return;}
   const card=method.value==='tarjeta';
   const amountMxn=card?Number(amount.value):null;
   if(card&&(!Number.isInteger(amountMxn)||amountMxn<20||amountMxn>50000)) {feedback.textContent='Indica un monto entero entre $20 y $50,000 MXN.';return;}
   submitButton.disabled=true;feedback.textContent='Registrando tu ayuda…';
   try{
     const res=await fetch('/api/donations',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({
       category:kind.value,method:method.value,name:$('donationName').value,email:$('donationEmail').value,
       phone:$('donationPhone').value,message:$('donationNotes').value,amount_mxn:amountMxn,consent:$('donationConsent').checked
     })});
     const data=await res.json().catch(()=>({}));
     if(!res.ok)throw new Error(data.error||'No pudimos registrar la solicitud.');
     const folio=data.id;
     $('donationReceipt').hidden=false;
     $('donationReceiptText').textContent=`Folio ${folio}. Tu ayuda quedó registrada en la base local. `+(card?'Todavía NO se ha realizado ningún cargo.':'Un responsable podrá revisar tu propuesta en el panel administrativo.');
     form.hidden=true;
     if(card && data.checkout_available){
       feedback.textContent='Abriendo pasarela segura para completar el pago…';
       const r=await fetch('/api/checkout',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({donation_id:folio})});
       const checkout=await r.json().catch(()=>({}));
       if(!r.ok)throw new Error((checkout.error||'La pasarela de pagos no está disponible.')+' El folio '+folio+' sigue registrado sin cargo.');
       const url=new URL(checkout.url);
       if(url.protocol!=='https:' || !(url.hostname==='checkout.stripe.com'||url.hostname.endsWith('.checkout.stripe.com'))){
          throw new Error('La pasarela respondió con un destino inesperado. No se inició un pago.');
       }
       location.assign(url.href);
       return;
     }
     if(card){
       feedback.textContent=`Folio ${folio} guardado. El cobro con tarjeta está pendiente de configurar; no se descontó dinero.`;
     } else feedback.textContent=`Registro guardado correctamente con folio ${folio}.`;
   }catch(err){
     feedback.textContent=err instanceof TypeError?'No fue posible conectar con el servidor. Inicia servidor.py.':err.message;
     feedback.classList.add('text-danger');
   }finally{submitButton.disabled=false;}
 });
 $('anotherDonation').addEventListener('click',()=>{
    $('donationReceipt').hidden=true;form.hidden=false;form.reset();form.classList.remove('was-validated');feedback.textContent='';feedback.classList.remove('text-danger');reflect();
 });
})();
