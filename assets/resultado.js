(()=>{
  'use strict';
  const el=document.getElementById('paymentStatus');
  const id=new URLSearchParams(location.search).get('donation_id');
  async function load(){
    if(!id){el.textContent='No se recibió ningún folio. Revisa tu registro.';return;}
    el.textContent='Consultando el folio…';
    try{const r=await fetch('/api/donations/'+encodeURIComponent(id),{cache:'no-store'});const d=await r.json();if(!r.ok)throw new Error(d.error||'No se encontró el folio.');
       el.textContent=d.status==='pagado'?'Pago confirmado mediante verificación del proveedor. ¡Gracias por tu apoyo!':d.status==='pago_fallido'?'El proveedor informó que el pago falló. No aparece como pagado.':`Folio ${id}: ${d.status}. Si regresaste de la página de pago, la confirmación del proveedor todavía puede estar pendiente.`;
    }catch(e){el.textContent=e.message;}
  }
  document.getElementById('checkPaymentStatus').addEventListener('click',load);load();
})();
