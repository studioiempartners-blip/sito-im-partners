/* I&M Partners · comportamenti comuni a tutte le pagine */
(function(){
  var doc=document, body=doc.body;

  /* vecchi indirizzi con # della versione a pagina unica */
  /* #servizi, #studio, #contatti ora sono sezioni della home 3D: restano solo i vecchi indirizzi senza equivalente */
  var old={'#professionisti':'/professionisti/','#scadenze':'/scadenze/','#note-legali':'/note-legali/'};
  if(location.pathname==='/'&&old[location.hash]){location.replace(old[location.hash]);return;}

  /* vetrina d'ingresso: solo in home, una volta per sessione del browser */
  var v=doc.getElementById('vetrina'), entra=doc.getElementById('entra');
  if(v&&entra&&doc.documentElement.classList.contains('v-on')){
    body.classList.add('locked');
    try{entra.focus({preventScroll:true})}catch(x){}
    entra.addEventListener('click',function(){
      try{sessionStorage.setItem('imp-v','1')}catch(x){}
      v.classList.add('out');
      body.classList.remove('locked');
      setTimeout(function(){doc.documentElement.classList.remove('v-on')},650);
    });
  }

  /* menu a tutta pagina */
  var ov=doc.getElementById('menu'),apri=doc.getElementById('menu-apri'),chiudi=doc.getElementById('menu-chiudi');
  function menu(on){
    if(!ov) return;
    ov.hidden=!on;apri.setAttribute('aria-expanded',on?'true':'false');
    body.classList.toggle('locked',on);
    try{(on?chiudi:apri).focus({preventScroll:true})}catch(x){}
  }
  /* tendina in 3D: la scena dietro si risveglia, le voci si inclinano sotto il dito */
  if(ov){
    new MutationObserver(function(){
      var on=!ov.hidden;doc.documentElement.classList.toggle('menu-open',on);
      try{doc.dispatchEvent(new CustomEvent('imp:menu',{detail:{on:on}}))}catch(x){}
    }).observe(ov,{attributes:true,attributeFilter:['hidden']});
    ov.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(a&&!ov.hidden&&apri) menu(false)});
    var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
    [].forEach.call(ov.querySelectorAll('.ov-main a'),function(a){
      if(still) return;
      function tilt(e){var r=a.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
        a.style.setProperty('--rx',(-y*16).toFixed(1)+'deg');a.style.setProperty('--ry',(x*14).toFixed(1)+'deg');a.style.setProperty('--tz','24px');a.classList.add('press');}
      function off(){a.style.setProperty('--rx','0deg');a.style.setProperty('--ry','0deg');a.style.setProperty('--tz','0px');a.classList.remove('press');}
      a.addEventListener('pointerdown',tilt);a.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'||a.classList.contains('press')) tilt(e)});
      a.addEventListener('pointerup',off);a.addEventListener('pointerleave',off);a.addEventListener('pointercancel',off);
    });
  }
  if(ov&&apri&&chiudi){
    apri.addEventListener('click',function(){menu(true)});
    chiudi.addEventListener('click',function(){menu(false)});
    doc.addEventListener('keydown',function(e){if(e.key==='Escape'&&!ov.hidden) menu(false)});
  }

  /* messaggi in apertura della home */
  var sl=[].slice.call(doc.querySelectorAll('#slides .slide')),cont=doc.getElementById('sl-c'),i=0,timer=null;
  if(sl.length>1&&cont){
    var vai=function(n){i=(n+sl.length)%sl.length;sl.forEach(function(s,k){s.classList.toggle('on',k===i);s.setAttribute('aria-hidden',k===i?'false':'true')});cont.textContent=(i+1)+' / '+sl.length;};
    var ferma=function(){if(timer){clearInterval(timer);timer=null}};
    var parti=function(){if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;ferma();timer=setInterval(function(){vai(i+1)},8000);};
    doc.getElementById('sl-prev').addEventListener('click',function(){vai(i-1);parti()});
    doc.getElementById('sl-next').addEventListener('click',function(){vai(i+1);parti()});
    var hero=doc.querySelector('.hero');
    hero.addEventListener('pointerenter',ferma);hero.addEventListener('pointerleave',parti);
    hero.addEventListener('focusin',ferma);hero.addEventListener('focusout',parti);
    vai(0);parti();
  }

  /* la "&" segue appena il puntatore */
  var amp=doc.querySelector('.hero .amp');
  if(amp&&matchMedia('(hover:hover)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    addEventListener('pointermove',function(e){
      amp.style.transform='translate('+((e.clientX/innerWidth-.5)*-26)+'px,calc(-52% + '+((e.clientY/innerHeight-.5)*-18)+'px))';
    });
  }

  /* pulsanti "Copia" */
  [].forEach.call(doc.querySelectorAll('.copy[data-copy]'),function(b){
    b.addEventListener('click',function(){
      var el=doc.getElementById(b.dataset.copy),t=el.textContent.trim();
      function sel(){var r=doc.createRange();r.selectNodeContents(el);var s=getSelection();s.removeAllRanges();s.addRange(r);}
      function ok(){b.textContent='Copiato';setTimeout(function(){b.textContent='Copia'},1600);}
      try{navigator.clipboard.writeText(t).then(ok,sel);}catch(e){sel();}
    });
  });

  /* modulo di contatto: invio senza lasciare la pagina (senza script funziona comunque) */
  var f=doc.getElementById('modulo');
  if(f){
    var st=doc.getElementById('m-stato'),btn=f.querySelector('button[type=submit]');
    var dici=function(t){st.hidden=false;st.textContent=t;};
    f.addEventListener('submit',function(e){
      if(!f.checkValidity()) return;
      e.preventDefault();
      btn.disabled=true;dici('Invio in corso…');
      var dati={};new FormData(f).forEach(function(v,k){dati[k]=v;});
      if(dati.botcheck){location.href='/grazie/';return;}
      delete dati.botcheck;delete dati.redirect;
      if(dati.email) dati.replyto=dati.email;
      fetch(f.action,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(dati)})
        .then(function(r){return r.json().then(function(j){if(!r.ok||!j.success) throw j;location.href='/grazie/';});})
        .catch(function(){
          /* invio online non riuscito: si apre il programma di posta con il messaggio già scritto */
          btn.disabled=false;
          var v=function(n){var el=f.elements[n];return el?String(el.value||'').trim():'';};
          var arg=f.elements.argomento,argT=arg&&arg.selectedIndex>0?arg.options[arg.selectedIndex].text:'';
          var corpo=v('messaggio')+'\n\n'+v('nome')+'\n'+v('email')+(v('telefono')?'\n'+v('telefono'):'');
          var href='mailto:studioiempartners@gmail.com?subject='+encodeURIComponent('Richiesta dal sito'+(argT?' · '+argT:''))+'&body='+encodeURIComponent(corpo);
          st.hidden=false;st.textContent='';
          st.appendChild(doc.createTextNode('L’invio dal sito non è riuscito. Puoi spedire lo stesso messaggio con il tuo programma di posta: '));
          var a=doc.createElement('a');a.href=href;a.textContent='apri l’e-mail già compilata';st.appendChild(a);
          st.appendChild(doc.createTextNode(', oppure scrivi a studioiempartners@gmail.com.'));
          location.href=href;
        });
    });
  }
})();
