/* Huellas que Salvan · Publicación de demostración.
   NO contiene servidor ni conexión a SQLite y no almacena datos enviados.
*/
(()=>{
  'use strict';
  document.querySelectorAll('form').forEach(form=>{
    // Simular el envío sin exfiltrar o almacenar información personal.
    form.addEventListener('submit',ev=>{
      ev.preventDefault();ev.stopImmediatePropagation();
      const key=form.id;
      const message= key==='donationForm'?'Demostración: tu elección de ayuda se visualizó, pero NO se cobró ni registró ninguna donación.':key==='reportForm'?'Demostración: NO se envió ninguna denuncia ni se almacenaron los datos del reporte.':'Demostración: NO se envió ni reservó hospedaje; los datos no se guardaron.';
      const existing=key==='donationForm'?'donationFeedback':key==='reportForm'?'reportFeedback':'hotelFeedback';
      const target=document.getElementById(existing);
      if(target){target.textContent=message;target.classList.add('demo-confirmation');}
      else {const p=document.createElement('p');p.className='demo-confirmation';p.textContent=message;form.append(p);}
    },true);
  });
  const donationBackend=document.getElementById('donationBackendStatus');
  if(donationBackend) donationBackend.textContent='Publicación demostrativa: no existe servidor de registros ni pasarela de pago activa en GitHub Pages.';
  const donationForm=document.getElementById('donationForm');
  if(donationForm){
    const params=new URLSearchParams(location.search);
    const kind=document.getElementById('donationKind');
    if(kind&&['alimento','medicinas','voluntariado'].includes(params.get('tipo')))kind.value=params.get('tipo');
    const method=document.getElementById('donationMethod');
    const amountWrap=document.getElementById('donationAmountWrap');
    const amount=document.getElementById('donationAmount');
    const paymentNote=document.getElementById('donationPaymentNote');
    const button=document.getElementById('donationSubmit');
    function sync(){const card=method?.value==='tarjeta';if(amountWrap)amountWrap.hidden=!card;if(paymentNote)paymentNote.hidden=!card;if(amount)amount.required=card;if(button)button.textContent='Ver confirmación de demostración →';}
    method?.addEventListener('change',sync);sync();
  }
})();
