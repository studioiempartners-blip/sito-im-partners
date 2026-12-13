"""Strato 3D del sito (dicembre 2026).

Si applica alle pagine già generate da build.py (che lo richiama alla fine):
- menù come nel video di riferimento (Servizi · Studio · Metodo · Incarichi + "Richiedi un incontro");
- home a racconto 3D (scena Three.js in assets/story3d.js, interfaccia in assets/home.js);
- pagine interne con apertura 3D, schede in vetro e chiusura con il marchio gigante;
- foglio di stile aggiuntivo _sorgenti/tred.css accodato ad assets/style.css;
- versioni ?v= ricalcolate per style.css e per gli script.
Uso diretto: python3 _sorgenti/tred.py  (non va eseguito due volte sulle stesse pagine).
"""
import re, hashlib, pathlib

SRC = pathlib.Path(__file__).resolve().parent
ROOT = SRC.parent
MARK = '<!-- tred -->'

AREE=[
 dict(slug="fiscale-tributario",t="Fiscale e tributario",d="Prima, durante e dopo la dichiarazione: imposte pianificate, adempimenti in ordine, un interlocutore con l'Amministrazione finanziaria.",
  c=["Dichiarazioni dei redditi","IVA e fatturazione elettronica","IRES, IRAP e imposte sostitutive","Scelta del regime fiscale"],chi="Persone, professionisti, imprese",rif="TUIR · D.P.R. 633/1972"),
 dict(slug="societario-operazioni-straordinarie",t="Societario e operazioni straordinarie",d="Le scelte che restano: forma giuridica, regole tra soci, cessioni, fusioni e acquisizioni d’azienda.",
  c=["Costituzione e statuti","Trasformazioni, fusioni e scissioni","Cessione e affitto d’azienda","Valutazioni e due diligence"],chi="Società e imprenditori",rif="Codice civile, artt. 2247 ss."),
 dict(slug="contabilita-bilanci",t="Contabilità e bilanci",d="Numeri tenuti con metodo: per adempiere, ma soprattutto per capire dove sta andando l'impresa.",
  c=["Contabilità ordinaria e semplificata","Bilancio d’esercizio e deposito","Situazioni infrannuali","Budget e controllo di gestione"],chi="Imprese e società",rif="Artt. 2423 ss. c.c. · principi OIC"),
 dict(slug="internazionalizzazione-gestione-societaria",t="Internazionalizzazione e gestione societaria",d="Per chi vende, compra o si insedia all'estero, per chi si trasferisce, e per una società sempre in regola.",
  c=["Residenza fiscale e doppie imposizioni","Scambi intracomunitari e Intrastat","Rientro in Italia e quadro RW","Segreteria societaria"],chi="Imprese con l'estero, persone",rif="Convenzioni contro le doppie imposizioni"),
 dict(slug="crisi-sovraindebitamento",t="Crisi d’impresa e sovraindebitamento",d="Quando i debiti superano la capacità di pagarli, la legge offre strumenti per ristrutturarli. Li usiamo con metodo.",
  c=["Prevenzione e adeguati assetti","Composizione negoziata","Concordato minore","Liquidazione controllata ed esdebitazione"],chi="Imprese, professionisti, consumatori",rif="D.Lgs. 14/2019 (CCII)"),
]
PIANI=[
 dict(k="consulenza",n="Consulenza",s="Un parere o una pratica singola",v="Una tantum",d="Per chi ha una domanda precisa o un adempimento da sistemare.",
  l=["Primo incontro su appuntamento","Analisi del caso e parere","Preventivo scritto prima di iniziare","Nessun vincolo successivo"]),
 dict(k="assistenza",n="Assistenza continuativa",s="Conti, dichiarazioni e scadenze tutto l'anno",v="Annuale",d="Per chi vuole un professionista di riferimento che segua conti e scadenze.",
  l=["Un professionista di riferimento","Contabilità e dichiarazioni","Scadenze pianificate in anticipo","Incarico scritto annuale"]),
 dict(k="operazioni",n="Operazioni straordinarie",s="Cessioni, fusioni, riorganizzazioni",v="Per progetto",d="Per i passaggi che cambiano la vita dell'impresa.",
  l=["Analisi fiscale e civilistica","Valutazione e due diligence","Coordinamento con notaio e legali","Preventivo per fasi"]),
]
PICKS=["Fiscale","Societario","Contabilità","Estero","Crisi d’impresa","Dichiarazione dei redditi","Apertura partita IVA","Altro"]
CHI=["Privato","Professionista","Impresa","Società"]
CHK='<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7"/><path d="m5 8.2 2 2 4-4.4"/></svg>'
ARR='<i aria-hidden="true">→</i>'

def main():
    pan=''.join(f'''
        <div class="sv-p{' on' if i==0 else ''}" data-i="{i}"{'' if i==0 else ' aria-hidden="true"'}>
          <h2 id="sv-{i}">{a["t"]}</h2>
          <p class="sv-d">{a["d"]}</p>
          <ul class="sv-c">{''.join(f'<li>{CHK}{x}</li>' for x in a["c"])}</ul>
          <dl class="sv-m"><div><dt>Per chi</dt><dd>{a["chi"]}</dd></div><div><dt>Riferimenti</dt><dd>{a["rif"]}</dd></div></dl>
          <a class="pill ghost sm" href="/aree/{a["slug"]}/">Approfondisci {ARR}</a>
        </div>''' for i,a in enumerate(AREE))
    steps=''.join(f'<li{" class=on" if i==0 else ""}><span>{i+1:02d}</span></li>' for i in range(5))
    rows=''.join(f'''<button type="button" class="pl-r{' on' if p["k"]=='assistenza' else ''}" data-k="{p["k"]}" aria-pressed="{'true' if p["k"]=='assistenza' else 'false'}"><span class="pl-n">{p["n"]}<small>{p["s"]}</small></span><span class="pl-v">{p["v"]}</span></button>''' for p in PIANI)
    det=''.join(f'''<div class="pl-d{' on' if p["k"]=='assistenza' else ''}" data-k="{p["k"]}"{'' if p["k"]=='assistenza' else ' hidden'}>
          <p>{p["d"]}</p>
          <ul>{''.join(f'<li>{CHK}{x}</li>' for x in p["l"])}</ul>
          <a class="pill" href="#contatti" data-piano="{p["n"]}">Inizia con {p["n"].split()[0].lower() if p["k"]!='consulenza' else 'una consulenza'} {ARR}</a>
        </div>''' for p in PIANI)
    picks=''.join(f'<button type="button" class="pick" aria-pressed="false">{x}</button>' for x in PICKS)
    chi=''.join(f'<button type="button" class="pick one" aria-pressed="false">{x}</button>' for x in CHI)
    return f'''<main id="contenuto" class="hm">

<section class="h-hero anc" data-k="0" id="top" aria-labelledby="h-t">
  <h1 id="h-t"><span class="h-k">Dottori commercialisti ad Aversa</span>Tutto lo studio.<br><span>A portata di mano.</span></h1>
  <a class="h-chip" href="/scadenze/" id="h-chip"><b>Prossima scadenza</b><span><span id="nx-d"></span> · <span id="nx-t">Calendario fiscale</span></span><span id="nx-c" hidden></span></a>
  <div class="h-bar">
    <a class="h-mail" href="mailto:studioiempartners@gmail.com"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="M1.5 8h13M8 1.5c-2.2 2-2.2 11 0 13M8 1.5c2.2 2 2.2 11 0 13"/></svg>studioiempartners@gmail.com</a>
    <a class="pill ghost" href="#contatti">Richiedi un incontro {ARR}</a>
    <span class="h-scroll" aria-hidden="true"></span>
  </div>
</section>

<section class="sv" id="servizi" aria-label="Servizi">
  <div class="sv-pin">
    <div class="wrap sv-w">
      <p class="eyebrow">Cosa facciamo <span class="acc"><span id="sv-n">01</span> / 05</span></p>
      <div class="sv-ps">{pan}
      </div>
      <div class="sv-st">
        <p class="sv-next">Prossima: <span id="sv-nx">{AREE[1]["t"].split(" e ")[0]}</span></p>
        <ol>{steps}</ol>
      </div>
    </div>
  </div>
  {''.join(f'<div class="anc sv-a" data-k="{i+1}" style="top:{i*100}svh"></div>' for i in range(5))}
</section>

<section class="wk anc" data-k="6" id="studio" aria-labelledby="wk-t">
  <div class="wrap wk-w">
    <p class="eyebrow">Lo studio <span class="acc">Aversa</span></p>
    <h2 id="wk-t">Due professionisti.<br>Un solo interlocutore.</h2>
    <p class="wk-p">I&amp;M Partners è lo studio dei dottori commercialisti Salvatore Iorio e Nazareno Mollichella, in via Filippo Saporito 58 ad Aversa (CE). Assistiamo imprese, società, professionisti e famiglie di Aversa e della provincia di Caserta nella consulenza fiscale e tributaria, societaria e contabile, nei rapporti con l'estero e nelle procedure di crisi d'impresa e sovraindebitamento. Ogni cliente ha un professionista di riferimento, che segue la pratica dall'analisi iniziale all'adempimento.</p>
    <div class="wk-cards">
      <a class="gl wk-c" href="/professionisti/#iorio"><span class="wk-i">I</span><span class="wk-n">Dott. Salvatore Iorio</span><span class="wk-r">Dottore Commercialista · ODCEC Napoli Nord n. 1849A</span><span class="wk-go">Profilo {ARR}</span></a>
      <a class="gl wk-c" href="/professionisti/#mollichella"><span class="wk-i">M</span><span class="wk-n">Dott. Nazareno Mollichella</span><span class="wk-r">Dottore Commercialista · ODCEC Napoli Nord n. 1860A</span><span class="wk-go">Profilo {ARR}</span></a>
    </div>
    <dl class="wk-f"><div><dt>Sede</dt><dd>Via Filippo Saporito 58, Aversa</dd></div><div><dt>Albo</dt><dd>ODCEC Napoli Nord, sez. A</dd></div><div><dt>Registri</dt><dd>Gestori della crisi da sovraindebitamento</dd></div><div><dt>Ricevimento</dt><dd>Solo su appuntamento</dd></div></dl>
    <a class="pill ghost" href="/studio/">Conosci lo studio {ARR}</a>
  </div>
</section>

<section class="mt anc" data-k="7" id="metodo" aria-labelledby="mt-t">
  <div class="wrap mt-w">
    <p class="eyebrow">Come lavoriamo <span class="acc">04 passaggi</span></p>
    <h2 id="mt-t">Dal primo incontro<br>all'affiancamento.</h2>
    <ol class="mt-s">
      <li class="gl"><span class="mt-n">01</span><b>Primo incontro</b><span>Su appuntamento, nella sede di Aversa. Raccogliamo documenti, domande e obiettivi.</span></li>
      <li class="gl"><span class="mt-n">02</span><b>Analisi</b><span>Esaminiamo la posizione fiscale, societaria e contabile e indichiamo criticità e possibili interventi.</span></li>
      <li class="gl"><span class="mt-n">03</span><b>Incarico scritto</b><span>Attività, complessità e compenso comunicati prima, per iscritto (art. 9, c. 4, D.L. 1/2012).</span></li>
      <li class="gl"><span class="mt-n">04</span><b>Affiancamento</b><span>Seguiamo gli adempimenti durante l'anno e aggiorniamo il cliente sulle novità che lo riguardano.</span></li>
    </ol>
  </div>
</section>

<section class="pl anc" data-k="8" id="incarichi" aria-labelledby="pl-t">
  <div class="wrap pl-w">
    <h2 id="pl-t">Tre modi di<br>lavorare con noi.</h2>
    <div class="pl-rows">{rows}
      <p class="pl-note">Compensi concordati per iscritto prima di iniziare, come previsto dall'art. 9, c. 4, D.L. 1/2012.</p>
    </div>
    <div class="pl-dets">{det}
    </div>
  </div>
</section>

<section class="ct anc" data-k="9" id="contatti" aria-labelledby="ct-t">
  <div class="wrap ct-w">
    <h2 id="ct-t">Dicci di cosa<br>hai bisogno.</h2>
    <form class="ct-f" id="modulo" name="contatti" method="POST" action="https://api.web3forms.com/submit">
      <input type="hidden" name="access_key" value="26752f22-884a-4b22-976e-b9f31f8bffcb">
      <input type="hidden" name="subject" value="Nuovo messaggio dal sito studioiempartners.it">
      <input type="hidden" name="from_name" value="Sito I&amp;M Partners">
      <input type="hidden" name="redirect" value="https://studioiempartners.it/grazie/">
      <p class="hp"><label>Non compilare questo campo <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off"></label></p>
      <input type="hidden" name="argomento" id="f-arg"><input type="hidden" name="tipo" id="f-chi"><input type="hidden" name="incarico" id="f-inc">
      <fieldset><legend>Di cosa si tratta?</legend><div class="picks" data-out="f-arg">{picks}</div></fieldset>
      <div class="ct-2">
        <label><span>Nome e cognome</span><input name="nome" type="text" autocomplete="name" required></label>
        <label><span>E-mail</span><input name="email" type="email" autocomplete="email" required></label>
      </div>
      <label><span>Il tuo caso in una riga o due</span><input name="messaggio" type="text" required></label>
      <fieldset><legend>Chi sei</legend><div class="picks" data-out="f-chi" data-one>{chi}</div></fieldset>
      <label class="ct-pv"><input name="privacy" type="checkbox" value="letta" required><span>Ho letto l'<a href="/note-legali/#privacy">informativa privacy</a> (art. 13 Reg. UE 2016/679).</span></label>
      <div class="ct-go"><button class="pill" type="submit">Invia {ARR}</button><span>Lo studio riceve solo su appuntamento.</span></div>
      <p class="stato" id="m-stato" role="status" hidden></p>
    </form>
  </div>
</section>

<section class="fx anc" data-k="10" id="fine" aria-labelledby="fx-t">
  <div class="wrap fx-top">
    <div>
      <h2 id="fx-t">Hai qualcosa<br>in mente?</h2>
      <a class="fx-mail" href="mailto:studioiempartners@gmail.com">studioiempartners@gmail.com</a>
      <p class="fx-tel"><a href="tel:+393317007176">+39 331 700 7176</a> · <a href="tel:+393318390268">+39 331 839 0268</a></p>
    </div>
    <nav class="fx-nav" aria-label="Menu secondario"><a href="#servizi">Servizi</a><a href="#studio">Studio</a><a href="#metodo">Metodo</a><a href="#incarichi">Incarichi</a><a href="#contatti">Contatti</a><a href="/scadenze/">Scadenze</a><a href="/strumenti/">Strumenti</a></nav>
  </div>
  <div class="fx-big" aria-hidden="true"><img src="/assets/logo.png" alt="" width="900" height="218"></div>
  <div class="wrap fx-fine">
    <span><img src="/assets/ordine.png" alt="" width="160" height="162">Dott. Salvatore Iorio (n. 1849A) e Dott. Nazareno Mollichella (n. 1860A), ODCEC Napoli Nord · Via Filippo Saporito 58, 81031 Aversa (CE) · P. IVA 04942040611</span>
    <span>© 2026 I&amp;M Partners · <a href="/note-legali/">Note legali e privacy</a> · <a href="/en/" hreflang="en">English</a></span>
  </div>
</section>

</main>
<button class="st-pause" id="st-pause" type="button" aria-pressed="false" aria-label="Metti in pausa l'animazione"><span aria-hidden="true"></span></button>
'''


TILE = {'aree/fiscale-tributario/index.html': 0, 'aree/societario-operazioni-straordinarie/index.html': 1,
        'aree/contabilita-bilanci/index.html': 2, 'aree/internazionalizzazione-gestione-societaria/index.html': 3,
        'aree/crisi-sovraindebitamento/index.html': 4, 'scadenze/index.html': 5, 'strumenti/index.html': 6,
        'contatti/index.html': 7}


def header(fn):
    home = fn == 'index.html'
    en = fn.startswith('en/')
    H = '' if home else '/'
    if en:
        items = [('Services', '/#servizi', ''), ('The firm', '/#studio', ''), ('Process', '/#metodo', ''), ('Plans', '/#incarichi', '')]
        pill, lab, brand = ('Book a meeting', '/contatti/'), 'Site sections', '/en/'
    else:
        cur = 'serv' if fn.startswith('aree/') else 'studio' if fn.startswith(('studio/', 'professionisti/')) else ''
        items = [('Servizi', H + '#servizi', 'serv'), ('Studio', H + '#studio', 'studio'), ('Metodo', H + '#metodo', 'met'), ('Incarichi', H + '#incarichi', 'inc')]
        pill, lab, brand = ('Richiedi un incontro', '#contatti' if home else '/contatti/'), 'Sezioni del sito', '/'
    nav = ''.join(f'<a href="{h}"' + (' aria-current="page"' if (not en and c == cur) else '') +
                  f' data-sec="{h.split("#")[1]}">{t}</a>' for t, h, c in items)
    return f'''<header class="top">
  <div class="wrap">
    <a class="brand" href="{brand}" aria-label="I&amp;M Partners Commercialisti, pagina iniziale"><img src="/assets/logo.png" alt="I&amp;M Partners Commercialisti" width="900" height="218"></a>
    <nav class="nav" aria-label="{lab}">{nav}</nav>
    <a class="pill" href="{pill[1]}">{pill[0]}</a>
    <button class="menu-btn" id="menu-apri" type="button" aria-expanded="false" aria-controls="menu" aria-label="Apri il menu"><span aria-hidden="true"></span></button>
  </div>
</header>'''


# icone (viewBox 48) per le voci della tendina, uguali alle tessere 3D
OV_ICONS = {
    'serv': '<path d="M12 6h18l8 8v28H12z"/><path d="M30 6v8h8M18 22h14M18 29h14M18 36h8"/>',
    'studio': '<path d="M6 18 24 7l18 11M8 41h32M10 18h28"/><path d="M14 22v15M24 22v15M34 22v15"/>',
    'met': '<path d="M10 12h28v28H10zM10 20h28M17 8v8M31 8v8"/><path d="M16 27h4M24 27h4M16 33h4M24 33h4"/>',
    'inc': '<path d="M12 6h18l8 8v28H12z"/><path d="M30 6v8h8M17 30l5 5 9-11"/>',
    'con': '<path d="M8 10h32v22H22l-9 8v-8H8z"/><path d="M15 19h18M15 25h12"/>',
}


def tendina(fn):
    """Menu a tendina in 3D (telefono e tablet), con le stesse voci del menù principale."""
    home = fn == 'index.html'
    en = fn.startswith('en/')
    H = '' if home else '/'
    cur_sub = ''
    if en:
        main = [('serv', 'Services', '/#servizi', 'Five practice areas'), ('studio', 'The firm', '/#studio', 'Two partners, one point of contact'),
                ('met', 'Process', '/#metodo', 'From first meeting to ongoing support'), ('inc', 'Plans', '/#incarichi', 'Three ways to work with us'),
                ('con', 'Contact', '/contatti/', 'By appointment, in Aversa')]
        sub = [('Deadlines', '/scadenze/'), ('Tools', '/strumenti/'), ('Partners', '/professionisti/'), ('Legal notes', '/note-legali/'), ('Italiano', '/')]
        close, cta, subl, cur = 'Close the menu', ('Book a meeting', '/contatti/'), 'Other pages', ''
    else:
        main = [('serv', 'Servizi', H + '#servizi', 'Cinque aree di attività'), ('studio', 'Studio', H + '#studio', 'Due professionisti, un interlocutore'),
                ('met', 'Metodo', H + '#metodo', "Dal primo incontro all'affiancamento"), ('inc', 'Incarichi', H + '#incarichi', 'Tre modi di lavorare con noi'),
                ('con', 'Contatti', '#contatti' if home else '/contatti/', 'Su appuntamento, ad Aversa')]
        sub = [('Scadenze e novità', '/scadenze/'), ('Strumenti', '/strumenti/'), ('Professionisti', '/professionisti/'),
               ('Aree di attività', '/aree/'), ('Lo studio', '/studio/'), ('Note legali', '/note-legali/'), ('English', '/en/')]
        close, cta, subl = 'Chiudi il menu', ('Richiedi un incontro', '#contatti' if home else '/contatti/'), 'Altre pagine'
        cur = ('serv' if fn.startswith('aree/') else 'studio' if fn.startswith(('studio/', 'professionisti/'))
               else 'con' if fn.startswith('contatti/') else '')
        cur_sub = {'scadenze/index.html': '/scadenze/', 'strumenti/index.html': '/strumenti/', 'professionisti/index.html': '/professionisti/',
                   'aree/index.html': '/aree/', 'studio/index.html': '/studio/', 'note-legali/index.html': '/note-legali/'}.get(fn, '')
    arr = '<i aria-hidden="true">&#8594;</i>'
    li = ''.join(
        f'<li style="--i:{i}"><a href="{h}"' + (' aria-current="page"' if k == cur else '') +
        f'><span class="ov-ic" aria-hidden="true"><svg viewBox="0 0 48 48">{OV_ICONS[k]}</svg></span>'
        f'<span class="ov-t"><span class="ov-n">{i + 1:02d}</span>{t}<small>{d}</small></span>{arr}</a></li>'
        for i, (k, t, h, d) in enumerate(main))
    sb = ''.join(f'<a href="{h}"' + (' aria-current="page"' if h == cur_sub else '') +
                 (' hreflang="en"' if h == '/en/' else ' hreflang="it"' if (en and h == '/') else '') + f'>{t}</a>' for t, h in sub)
    return (f'<div class="ov" id="menu" hidden>\n'
            f'  <div class="ov-top"><img src="/assets/logo.png" alt="I&amp;M Partners Commercialisti" width="900" height="218">'
            f'<button class="ov-x" id="menu-chiudi" type="button" aria-label="{close}"><span aria-hidden="true"></span></button></div>\n'
            f'  <nav class="ov-main" aria-label="Menu"><ol>{li}</ol></nav>\n'
            f'  <nav class="ov-sub" aria-label="{subl}">{sb}</nav>\n'
            f'  <div class="ov-foot"><a class="pill" href="{cta[1]}">{cta[0]} {arr}</a>'
            f'<a href="tel:+393317007176">+39 331 700 7176</a><a href="mailto:studioiempartners@gmail.com">studioiempartners@gmail.com</a></div>\n'
            f'</div>')


def footer(en):
    if en:
        h = 'Have something<br>in mind?'
        nav = '<a href="/#servizi">Services</a><a href="/#studio">The firm</a><a href="/#metodo">Process</a><a href="/#incarichi">Plans</a><a href="/contatti/">Contact</a>'
        fine2 = '© 2026 I&amp;M Partners · <a href="/note-legali/">Legal notes</a> · <a href="/" hreflang="it">Italiano</a>'
    else:
        h = 'Hai qualcosa<br>in mente?'
        nav = '<a href="/#servizi">Servizi</a><a href="/#studio">Studio</a><a href="/#metodo">Metodo</a><a href="/#incarichi">Incarichi</a><a href="/contatti/">Contatti</a><a href="/scadenze/">Scadenze</a><a href="/strumenti/">Strumenti</a>'
        fine2 = '© 2026 I&amp;M Partners · <a href="/note-legali/">Note legali e privacy</a> · <a href="/en/" hreflang="en">English</a>'
    return f'''<footer class="fx fx-page">
  <div class="wrap fx-top">
    <div>
      <p class="fx-h">{h}</p>
      <a class="fx-mail" href="mailto:studioiempartners@gmail.com">studioiempartners@gmail.com</a>
      <p class="fx-tel"><a href="tel:+393317007176">+39 331 700 7176</a> · <a href="tel:+393318390268">+39 331 839 0268</a></p>
    </div>
    <nav class="fx-nav" aria-label="{'Secondary menu' if en else 'Menu secondario'}">{nav}</nav>
  </div>
  <div class="fx-big" aria-hidden="true"><img src="/assets/logo.png" alt="" width="900" height="218" loading="lazy"></div>
  <div class="wrap fx-fine">
    <span><img src="/assets/ordine.png" alt="" width="160" height="162" loading="lazy">Dott. Salvatore Iorio (n. 1849A) e Dott. Nazareno Mollichella (n. 1860A), ODCEC Napoli Nord · Via Filippo Saporito 58, 81031 Aversa (CE) · P. IVA 04942040611</span>
    <span>{fine2}</span>
  </div>
</footer>'''


def ver(name):
    p = ROOT / 'assets' / name
    return hashlib.md5(p.read_bytes()).hexdigest()[:8]


def applica():
    pages = sorted(str(p.relative_to(ROOT)) for p in ROOT.rglob('*.html')
                   if not str(p.relative_to(ROOT)).startswith(('_sorgenti', '.git', 'google')))
    # 1. foglio di stile
    css_p = ROOT / 'assets' / 'style.css'
    css = css_p.read_text(encoding='utf-8')
    css = css.split('\n/* ===== tred: strato 3D ===== */\n')[0]
    css_p.write_text(css + '\n/* ===== tred: strato 3D ===== */\n' + (SRC / 'tred.css').read_text(encoding='utf-8'), encoding='utf-8')
    head_add = ('<link rel="preload" href="/fonts/urbanist-latin-300-normal.woff2" as="font" type="font/woff2" crossorigin>'
                f'<script src="/assets/tilt.js?v={ver("tilt.js")}" defer></script>'
                f'<script type="module" src="/assets/story3d.js?v={ver("story3d.js")}"></script>')
    stage = '<canvas class="stage" id="stage" aria-hidden="true"></canvas><div class="stage-shade" aria-hidden="true"></div>\n'
    for fn in pages:
        p = ROOT / fn
        s = p.read_text(encoding='utf-8')
        if MARK in s:
            continue
        en = fn.startswith('en/')
        s = re.sub(r'<header class="top">.*?</header>', lambda m: header(fn), s, count=1, flags=re.S)
        s = s.replace('</head>', head_add + '\n' + MARK + '\n</head>', 1) if '</head>' in s else s.replace('<body', MARK + head_add + '\n<body', 1)
        s = re.sub(r'\n?<div class="dock">.*?</div>', '', s, flags=re.S)
        if fn == 'index.html':
            vet = re.search(r'\n<div class="vetrina".*?\n</div>\n', s, re.S)
            vet = vet.group(0) if vet else ''
            s = s.replace(vet, '\n', 1)
            s = re.sub(r'<main id="contenuto">.*?</main>', lambda m: vet.strip() + '\n' + stage + main(), s, count=1, flags=re.S)
            s = re.sub(r'\n?<footer>.*?</footer>', '', s, count=1, flags=re.S)
            s = re.sub(r'<body[^>]*>', '<body class="home3d">', s, count=1)
            s = s.replace(head_add, head_add + f'<script src="/assets/home.js?v={ver("home.js")}" defer></script>', 1)
        else:
            t = TILE.get(fn, -1)
            s = re.sub(r'<body[^>]*>', f'<body class="vs" data-tile="{t}">', s, count=1)
            s = s.replace('<main', stage + '<main', 1)
            s = re.sub(r'<footer>.*?</footer>', lambda m: footer(en), s, count=1, flags=re.S)
            m = re.search(r'(<main[^>]*>\s*)<section class="([^"]*)"', s)
            if m:
                s = s[:m.start()] + m.group(1) + f'<section class="{m.group(2)} vs-hero"' + s[m.end():]
        p.write_text(s, encoding='utf-8')
    # 1b. menu a tendina: sempre rigenerato (operazione ripetibile)
    for fn in pages:
        p = ROOT / fn
        s = p.read_text(encoding='utf-8')
        s2 = re.sub(r'<div class="ov" id="menu" hidden>.*?\n</div>', lambda m: tendina(fn), s, count=1, flags=re.S)
        if s2 != s:
            p.write_text(s2, encoding='utf-8')
    # 1c. ricerca su Google: titolo e descrizione della home, 3D caricato dopo il contenuto, sitemap aggiornata
    home = ROOT / 'index.html'
    h = home.read_text(encoding='utf-8')
    TIT = 'Commercialista ad Aversa (CE) · I&amp;M Partners Commercialisti'
    DES = ("Dottori commercialisti ad Aversa (CE): consulenza fiscale e tributaria, societaria, contabilità e bilanci, "
           "internazionalizzazione, crisi d'impresa e sovraindebitamento. Studio I&amp;M Partners, si riceve su appuntamento.")
    h = re.sub(r'<title>.*?</title>', f'<title>{TIT}</title>', h, count=1, flags=re.S)
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{DES}">', h, count=1)
    h = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{TIT}">', h, count=1)
    h = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{DES}">', h, count=1)
    home.write_text(h, encoding='utf-8')
    for fn in pages:
        p = ROOT / fn
        s = p.read_text(encoding='utf-8')
        s2 = re.sub(r'<script type="module" src="(/assets/story3d\.js\?v=[0-9a-f]+)"></script>',
                    r'<script>addEventListener("load",function(){var go=function(){var s=document.createElement("script");s.type="module";s.src="\1";document.head.appendChild(s)};"requestIdleCallback" in window?requestIdleCallback(go,{timeout:1500}):setTimeout(go,300)})</script>', s)
        if s2 != s:
            p.write_text(s2, encoding='utf-8')
    oggi = __import__('datetime').date.today().isoformat()
    sm = ROOT / 'sitemap.xml'
    if sm.exists():
        sm.write_text(re.sub(r'<lastmod>[^<]*</lastmod>', f'<lastmod>{oggi}</lastmod>', sm.read_text(encoding='utf-8')), encoding='utf-8')
    # 2. versioni aggiornate per gli asset modificati
    for fn in pages:
        p = ROOT / fn
        s = p.read_text(encoding='utf-8')
        for a in ('style.css', 'site.js', 'scadenze.js', 'strumenti.js', 'story3d.js', 'home.js', 'tilt.js'):
            if (ROOT / 'assets' / a).exists():
                s = re.sub(rf'/assets/{re.escape(a)}\?v=[0-9a-f]+', f'/assets/{a}?v={ver(a)}', s)
        p.write_text(s, encoding='utf-8')
    return len(pages)


if __name__ == '__main__':
    print(f'strato 3D applicato a {applica()} pagine')
