"""Modello editoriale del sito (dicembre 2026, sullo stile del video di riferimento "studio legale").

Si applica alle pagine già generate da build.py:
- caricamento con il monogramma I&M e il contatore, poi "Entra" con il simbolo dell'Ordine;
- intestazione: monogramma + nome · MENU al centro · telefono a destra; menu a tutta pagina;
- home: titolo enorme, aree con foto in pila, carosello curvo, professionisti, metodo, scadenze,
  domande, modulo su foglio in due passi, chiusura editoriale;
- pagine interne nello stesso stile; foglio di stile _sorgenti/tpl.css; script assets/tpl.js.
Uso diretto: python3 _sorgenti/tpl.py  (sulle pagine appena generate).
"""
import re, hashlib, pathlib, html as H, datetime

SRC = pathlib.Path(__file__).resolve().parent
ROOT = SRC.parent
MARK = '<!-- tpl -->'
ARR = '<i aria-hidden="true">&#8594;</i>'
DOT = '<span class="dot" aria-hidden="true"></span>'

MONO = '<span class="mono" aria-hidden="true"><b>I&amp;M</b></span>'

AREE = [
    dict(slug='fiscale-tributario', h='Fiscale<br>&amp; tributario', t='Fiscale e tributario',
         q='Prima, durante e dopo la dichiarazione: imposte pianificate, adempimenti in ordine.',
         r='TUIR · D.P.R. 633/1972.', foto=['fiscale', 'calcolatrice', 'firma'],
         c=['Dichiarazioni dei redditi', 'IVA e fatturazione elettronica', 'IRES, IRAP e imposte sostitutive', 'Scelta del regime fiscale'], chi='Persone, professionisti, imprese'),
    dict(slug='societario-operazioni-straordinarie', h='Societario<br>&amp; straordinarie', t='Societario e operazioni straordinarie',
         q='Forma giuridica, regole tra soci, cessioni e fusioni: le scelte che restano.',
         r='Codice civile, artt. 2247 ss.', foto=['societario', 'riunione', 'firma'],
         c=['Costituzione e statuti', 'Trasformazioni, fusioni e scissioni', 'Cessione e affitto d’azienda', 'Valutazioni e due diligence'], chi='Società e imprenditori'),
    dict(slug='contabilita-bilanci', h='Contabilità<br>&amp; bilanci', t='Contabilità e bilanci',
         q='Numeri tenuti con metodo, per adempiere e per decidere.',
         r='Artt. 2423 ss. c.c. · principi OIC.', foto=['contabilita', 'scrivania', 'calcolatrice'],
         c=['Contabilità ordinaria e semplificata', 'Bilancio d’esercizio e deposito', 'Situazioni infrannuali', 'Budget e controllo di gestione'], chi='Imprese e società'),
    dict(slug='internazionalizzazione-gestione-societaria', h='Estero &amp; gestione<br>societaria', t='Internazionalizzazione e gestione societaria',
         q='Per chi opera con l’estero, per chi si trasferisce, per una società sempre in regola.',
         r='Convenzioni contro le doppie imposizioni.', foto=['internazionale', 'incontro', 'sala'],
         c=['Residenza fiscale e doppie imposizioni', 'Scambi intracomunitari e Intrastat', 'Rientro in Italia e quadro RW', 'Segreteria societaria'], chi='Imprese con l’estero, persone'),
    dict(slug='crisi-sovraindebitamento', h='Crisi d’impresa &amp;<br>sovraindebitamento', t='Crisi d’impresa e sovraindebitamento',
         q='Quando i debiti superano la capacità di pagarli, la legge offre strumenti. Li usiamo con metodo.',
         r='D.Lgs. 14/2019 (CCII).', foto=['crisi', 'biblioteca', 'studio'],
         c=['Prevenzione e adeguati assetti', 'Composizione negoziata', 'Concordato minore', 'Liquidazione controllata ed esdebitazione'], chi='Imprese, professionisti, consumatori'),
]

# carosello "Cosa seguiamo": attività reali dello studio
LAVORI = [
    ('sala', 'Riunioni degli organi sociali', 'Assemblee, verbali, adempimenti societari', 3, 'Convocazioni, verbali e adempimenti di assemblee e consigli, perché la società resti sempre in regola.'),
    ('studio', 'Pareri scritti', 'Analisi del caso e risposta per iscritto', 0, 'Una domanda precisa riceve una risposta scritta, con i riferimenti normativi su cui si basa.'),
    ('societario', 'Costituzione di società', 'Atto, statuto, patti tra soci', 1, 'Scelta della forma giuridica, statuto e regole tra soci, impostati pensando agli anni che verranno.'),
    ('incontro', 'Cessione d’azienda', 'Valutazione, trattativa, atto', 1, 'Valutazione, aspetti fiscali e civilistici della cessione o dell’affitto d’azienda, fino all’atto.'),
    ('contabilita', 'Bilancio d’esercizio', 'Redazione e deposito al Registro delle imprese', 2, 'Redazione del bilancio, nota integrativa e deposito al Registro delle imprese nei termini.'),
    ('fiscale', 'Dichiarazioni dei redditi', 'Persone, professionisti, società', 0, 'Dichiarazioni di persone fisiche, società di persone e di capitali, con i versamenti pianificati.'),
    ('internazionale', 'Scambi con l’estero', 'IVA intracomunitaria e Intrastat', 3, 'Cessioni e acquisti intracomunitari, esportazioni, elenchi Intrastat e plafond.'),
    ('crisi', 'Composizione negoziata', 'Prevenzione e gestione della crisi', 4, 'Quando l’impresa è in difficoltà, gli strumenti per trattare con i creditori prima che sia tardi.'),
    ('scrivania', 'Controllo di gestione', 'Budget, reporting, analisi per indici', 2, 'Situazioni periodiche, budget e indici per capire dove sta andando l’impresa.'),
    ('biblioteca', 'Contenzioso tributario', 'Contraddittorio e assistenza', 0, 'Dalla comunicazione di irregolarità al contraddittorio con l’Amministrazione finanziaria.'),
    ('tavolo', 'Primo incontro', 'Su appuntamento, ad Aversa', -1, 'Si comincia sempre da una conversazione, nella sede di via Filippo Saporito 58 ad Aversa.'),
]

PROF = {
    'iorio': ('Dott. Salvatore Iorio', 'I', '1849A'),
    'mollichella': ('Dott. Nazareno Mollichella', 'M', '1860A'),
}

FASI = [
    ('Primo incontro', 'Su appuntamento, nella sede di Aversa. Raccogliamo documenti, domande e obiettivi.', 'Aversa', 'su appuntamento'),
    ('Analisi', 'Esaminiamo la posizione fiscale, societaria e contabile e indichiamo criticità e possibili interventi.', 'Per iscritto', 'criticità e interventi'),
    ('Incarico scritto', 'Attività, complessità e compenso sono comunicati prima, per iscritto.', 'Art. 9', 'c. 4, D.L. 1/2012'),
    ('Affiancamento', 'Seguiamo gli adempimenti durante l’anno e aggiorniamo il cliente sulle novità che lo riguardano.', 'Tutto', 'l’anno'),
]


def ver(name):
    p = ROOT / 'assets' / name
    return hashlib.md5(p.read_bytes()).hexdigest()[:8] if p.exists() else '0'


def img(nome, alt='', cls='', sizes='(min-width:900px) 360px, 70vw', eager=False):
    return (f'<img class="{cls}" src="/assets/img/{nome}-800.webp" srcset="/assets/img/{nome}-800.webp 800w, /assets/img/{nome}-l.webp 1024w" '
            f'sizes="{sizes}" alt="{alt}" loading="{"eager" if eager else "lazy"}" decoding="async">')


def header(en=False):
    return f'''<header class="tp-h">
  <a class="tp-brand" href="{'/en/' if en else '/'}" aria-label="I&amp;M Partners Commercialisti, pagina iniziale">{MONO}<span>I&amp;M Partners</span></a>
  <button class="tp-menu" id="menu-apri" type="button" aria-expanded="false" aria-controls="menu"><span class="bars" aria-hidden="true"></span>Menu</button>
  <a class="tp-tel" href="tel:+393317007176">+39 331 700 7176</a>
</header>'''


def menu(fn, en=False):
    """Menu a tutta pagina: tutte le sezioni in grande, anteprima fotografica a destra, pagine e contatti sotto."""
    H = '' if fn == 'index.html' else '/'
    if en:
        big = [('Practice areas', H + '#aree', 'societario', 'Five areas, one point of contact'), ('What we handle', H + '#lavori', 'contabilita', 'Real work, file by file'),
               ('Partners', H + '#studio', 'incontro', 'The partner you meet runs your file'), ('Process', H + '#metodo', 'firma', 'From first meeting to ongoing support'),
               ('Deadlines', H + '#scadenze', 'calcolatrice', 'Updated every day'), ('Questions', H + '#domande', 'biblioteca', 'Before you call'),
               ('Contact', H + '#contatti', 'studio', 'By appointment, in Aversa')]
        small = [('The firm', '/studio/'), ('Practice areas', '/aree/'), ('Partners', '/professionisti/'), ('Deadlines', '/scadenze/'), ('Tools', '/strumenti/'), ('Legal notes', '/note-legali/'), ('Italiano', '/')]
        lab, close, cl = 'Menu', 'Close the menu', 'Close'
    else:
        big = [('Aree di attività', H + '#aree', 'societario', 'Cinque aree, un solo interlocutore'), ('Cosa seguiamo', H + '#lavori', 'contabilita', 'Il lavoro di tutti i giorni'),
               ('Professionisti', H + '#studio', 'incontro', 'Chi incontri segue la tua pratica'), ('Metodo', H + '#metodo', 'firma', 'Dal primo incontro all’affiancamento'),
               ('Scadenze', H + '#scadenze', 'calcolatrice', 'Il calendario, aggiornato ogni giorno'), ('Domande', H + '#domande', 'biblioteca', 'Prima di chiamare'),
               ('Contatti', H + '#contatti', 'studio', 'Su appuntamento, ad Aversa')]
        small = [('Lo studio', '/studio/'), ('Aree di attività', '/aree/'), ('Professionisti', '/professionisti/'), ('Scadenze e novità', '/scadenze/'),
                 ('Strumenti', '/strumenti/'), ('Contatti', '/contatti/'), ('Note legali', '/note-legali/'), ('English', '/en/')]
        lab, close, cl = 'Menu', 'Chiudi il menu', 'Chiudi'
    cur = '/' + fn.split('/')[0] + '/' if '/' in fn else ''
    li = ''.join(f'<li style="--i:{i}"><a href="{h}" data-ph="{k}"><span class="n">{i + 1:02d}</span><span class="t">{t}<small>{d}</small></span></a></li>'
                 for i, (t, h, k, d) in enumerate(big))
    sm = ''.join(f'<a href="{h}"' + (' aria-current="page"' if h == cur else '') + f'>{t}</a>' for t, h in small)
    pics = ''.join(img(k, '', 'ovp' + (' on' if i == 0 else ''), sizes='420px') .replace('<img ', f'<img data-k="{k}" ') for i, (_, _, k, _) in enumerate(big))
    return f'''<div class="ov tp-ov" id="menu" hidden>
  <div class="tp-ov-top">{MONO}<button class="tp-menu" id="menu-chiudi" type="button" aria-label="{close}"><span class="x" aria-hidden="true"></span>{cl}</button></div>
  <div class="tp-ov-body">
    <nav class="tp-ov-nav" aria-label="{lab}"><ol>{li}</ol></nav>
    <div class="tp-ov-pic" aria-hidden="true">{pics}<span class="tp-ov-cap" id="tp-ov-cap"></span></div>
  </div>
  <div class="tp-ov-foot"><nav class="tp-ov-pages" aria-label="{'Pages' if en else 'Pagine'}">{sm}</nav><div><a href="tel:+393317007176">+39 331 700 7176</a><a href="mailto:studioiempartners@gmail.com">studioiempartners@gmail.com</a><span>Via Filippo Saporito 58, Aversa</span></div></div>
</div>'''


def footer(en=False):
    return f'''<footer class="tp-f">
  <div class="tp-fg">
    <div class="tp-fb">{MONO}<span>I&amp;M Partners</span></div>
    <div><p class="k">{'Write' if en else 'Scrivi'}</p><p><span>E.</span> <a href="mailto:studioiempartners@gmail.com">studioiempartners@gmail.com</a></p><p><span>T.</span> <a href="tel:+393317007176">+39 331 700 7176</a></p><p><span>T.</span> <a href="tel:+393318390268">+39 331 839 0268</a></p></div>
    <div><p class="k">{'Visit' if en else 'Vieni'}</p><p>Via Filippo Saporito 58, 81031 Aversa (CE)</p><p>{'By appointment only' if en else 'Solo su appuntamento'}</p></div>
    <div><p class="k">{'Deadlines · updated daily' if en else 'Scadenze e novità · ogni giorno feriale'}</p><a class="tp-fl" href="/scadenze/"><span>{'Tax calendar and news' if en else 'Calendario e novità fiscali'}</span>{ARR}</a></div>
  </div>
  <p class="tp-fbig">{'One partner for every client.' if en else 'Un professionista per ogni cliente.'}</p>
  <div class="tp-ff"><span>© 2026 I&amp;M Partners · Dott. Salvatore Iorio (n. 1849A) e Dott. Nazareno Mollichella (n. 1860A), ODCEC Napoli Nord · P. IVA 04942040611</span><span><a href="/note-legali/">{'Legal notes' if en else 'Note legali e privacy'}</a> · <a href="{'/' if en else '/en/'}">{'Italiano' if en else 'English'}</a></span></div>
</footer>'''


def loader():
    return f'''<div class="vetrina tp-load" id="vetrina" role="dialog" aria-modal="true" aria-label="I&amp;M Partners Commercialisti">
  <div class="tp-load-c">
    <span class="mono big" aria-hidden="true"><b>I&amp;M</b></span>
    <div class="tp-load-in">
      <img src="/assets/ordine.png" alt="" width="160" height="162">
      <p>Ordine dei Dottori Commercialisti<br>e degli Esperti Contabili di Napoli Nord</p>
      <button class="tp-enter" id="entra" type="button">Entra {ARR}</button>
    </div>
  </div>
  <span class="tp-count" id="tp-count" aria-hidden="true">0</span>
  <span class="tp-load-name" aria-hidden="true">I&amp;M Partners</span>
  <span class="tp-bar" aria-hidden="true"><i id="tp-bar"></i></span>
</div>'''


def faq_home():
    """Una domanda per area, prese dalle pagine delle aree (stesso testo, sempre allineato)."""
    out = []
    for a in AREE:
        p = ROOT / 'aree' / a['slug'] / 'index.html'
        if not p.exists():
            continue
        m = re.search(r'<details>\s*<summary>(.*?)</summary>\s*<div class="ans">(.*?)</div>\s*</details>', p.read_text(encoding='utf-8'), re.S)
        if m:
            out.append((m.group(1).strip(), m.group(2).strip(), a))
    return out


def dati():
    import json
    d = {
        'aree': [dict(t=a['t'], q=a['q'], r=a['r'], c=a['c'], chi=a['chi'], f=a['foto'][0], u=f"/aree/{a['slug']}/") for a in AREE],
        'lavori': [dict(t=t, s=sub, d=dd, f=f, a=(AREE[k]['t'] if k >= 0 else ''), u=(f"/aree/{AREE[k]['slug']}/" if k >= 0 else '#contatti')) for f, t, sub, k, dd in LAVORI],
        'prof': {k: dict(t=n, i=i, n=num) for k, (n, i, num) in PROF.items()},
    }
    return '<script type="application/json" id="tp-data">' + json.dumps(d, ensure_ascii=False).replace('</', '<\\/') + '</script>'


SHEET = '''<div class="tp-sheet" id="tp-sheet" hidden><div class="tp-sh-bg" data-close></div>
  <article class="tp-sh-card" role="dialog" aria-modal="true" aria-labelledby="tp-sh-t"><button class="tp-sh-x" type="button" data-close aria-label="Chiudi">Chiudi <span aria-hidden="true">&#215;</span></button><div class="tp-sh-in" id="tp-sh-in"></div></article>
</div>'''


def home():
    short = ['Fiscale', 'Societario', 'Contabilità', 'Estero', 'Crisi d’impresa']
    fan = ''.join(f'''<button type="button" class="fan-c{' on' if i == 0 else ''}" style="--i:{i}" data-i="{i}" aria-pressed="{'true' if i == 0 else 'false'}" aria-label="{a['t']}">{img(a['foto'][0], '', 'fan-img', sizes='220px', eager=True)}<span class="fan-cap"><b>{i + 1:02d}</b>{short[i]}</span></button>''' for i, a in enumerate(AREE))
    heads = ''.join(f'<h3 class="pr-h{" on" if i == 0 else ""}" data-i="{i}"><a href="/aree/{a["slug"]}/">{a["h"]}</a></h3>' for i, a in enumerate(AREE))
    descs = ''.join(f'''<div class="pr-d{' on' if i == 0 else ''}" data-i="{i}"><p class="pr-dq">{a['q']}</p><ul>{''.join(f'<li>{c}</li>' for c in a['c'])}</ul><p class="pr-m"><span>{a['r']}</span><a class="tp-link" href="/aree/{a['slug']}/">{a['t']} {ARR}</a></p></div>''' for i, a in enumerate(AREE))
    cards = ''.join(f'''<figure class="mt-c" style="--k:{i}" data-open="lavoro" data-k="{i}" role="button" tabindex="-1" aria-label="Apri: {t}">{img(f, '', sizes='280px')}<figcaption><b>{t}</b><span>{d}</span></figcaption></figure>''' for i, (f, t, d, k, dd) in enumerate(LAVORI))
    fasi = ''.join(f'''<li class="hr-i{' on' if i == 0 else ''}"><p class="hr-t" role="button" tabindex="0"><span class="arr" aria-hidden="true">&#8627;</span>{t}</p><div class="hr-d"><p>{d}</p><p class="hr-m"><b>{m1}</b><span>{m2}</span></p></div></li>''' for i, (t, d, m1, m2) in enumerate(FASI))
    faq = ''.join(f'''<details{' open' if i == 0 else ''}><summary><span class="arr" aria-hidden="true">&#8627;</span>{q}</summary><div class="ans">{a_}<p class="src"><a href="/aree/{ar["slug"]}/">{ar["t"]} {ARR}</a></p></div></details>''' for i, (q, a_, ar) in enumerate(faq_home()))
    opts = ''.join(f'<option value="{a["slug"]}">{a["t"]}</option>' for a in AREE)
    return f'''<main id="contenuto" class="tp-home">

<section class="tp-hero" aria-labelledby="hero-t">
  <p class="tp-side l"><span>I&amp;M Partners</span><em>Aversa</em></p>
  <p class="tp-side r"><span>Contatti.</span><em>N&#186; 58</em></p>
  <h1 id="hero-t"><span class="tp-k">Dottori commercialisti ad Aversa</span><span class="ln">Mettiamo ordine</span><span class="ln">nei conti</span></h1>
  <p class="tp-sub">Fiscale, societario, bilanci, estero e crisi d’impresa.<br>Aversa (CE), via Filippo Saporito 58.</p>
  <p class="tp-hb l">Solo su appuntamento · Aversa</p>
  <a class="tp-hb r tp-link" href="#contatti">Richiedi un incontro {ARR}</a>
</section>

<section class="ar" id="aree" aria-label="Aree di attività">
  <div class="pr-pin">
    <p class="tp-lab">{DOT}Aree di attività</p>
    <div class="pr-hs">{heads}</div>
    <div class="fan" id="fan" role="group" aria-label="Scegli l’area">{fan}</div>
    <div class="pr-ds">{descs}</div>
    <p class="pr-n"><span id="pr-n">01</span> / 05</p>
  </div>
</section>

<section class="mt" id="lavori" aria-labelledby="mt-t">
  <p class="tp-lab" id="mt-t">{DOT}Cosa seguiamo</p>
  <div class="mt-v" id="mt-v" aria-label="Carosello delle attività: trascina per scorrere" tabindex="0"><div class="mt-r" id="mt-r">{cards}</div><span class="mt-drag" id="mt-drag" aria-hidden="true">Trascina</span></div>
</section>

<section class="pp" id="studio" aria-labelledby="pp-t">
  <p class="tp-lab">{DOT}Professionisti</p>
  <h2 id="pp-t">Il professionista che incontri<br>segue la tua pratica.</h2>
  <div class="pp-g">
    <span class="hat"></span><a class="pp-c" href="/professionisti/#iorio" data-open="prof" data-k="iorio"><b>I</b><span>Dott. Salvatore Iorio</span><small>ODCEC Napoli Nord · n. 1849A</small></a><span class="hat"></span>
    <span class="hat"></span><span class="pp-m">{MONO}</span><span class="hat"></span>
    <span class="hat"></span><a class="pp-c" href="/professionisti/#mollichella" data-open="prof" data-k="mollichella"><b>M</b><span>Dott. Nazareno Mollichella</span><small>ODCEC Napoli Nord · n. 1860A</small></a><span class="hat"></span>
  </div>
  <p class="pp-p">I&amp;M Partners è lo studio dei dottori commercialisti Salvatore Iorio e Nazareno Mollichella, in via Filippo Saporito 58 ad Aversa (CE). Assistiamo imprese, società, professionisti e famiglie di Aversa e della provincia di Caserta. Entrambi sono iscritti al registro dei gestori della crisi da sovraindebitamento.</p>
  <a class="tp-link c" href="/studio/">Conosci lo studio {ARR}</a>
</section>

<section class="hr" id="metodo" aria-labelledby="hr-t">
  <div class="hr-pin">
    <div class="hr-l">
      <p class="tp-lab">{DOT}Come lavoriamo</p>
      <h2 id="hr-t">Dal primo incontro<br>all’affiancamento.</h2>
      <p class="tp-small">Ogni pratica attraversa quattro fasi. Sai sempre in quale sei, cosa costa e cosa ci serve da te.</p>
    </div>
    <ol class="hr-list" id="hr-list">{fasi}</ol>
  </div>
</section>

<section class="sc" id="scadenze" aria-labelledby="sc-t">
  <div class="sc-l">
    <p class="tp-lab">{DOT}Scadenze</p>
    <h2 id="sc-t">In calendario.</h2>
    <p class="tp-small">Le prossime scadenze fiscali, ricalcolate ogni giorno sulla data di oggi.</p>
    <ul class="sc-links"><li><a href="/scadenze/">Calendario completo {ARR}</a></li><li><a href="/scadenze/#novita">Novità fiscali {ARR}</a></li><li><a href="/strumenti/">Strumenti di calcolo {ARR}</a></li></ul>
  </div>
  <div class="sc-r">
    <div class="sc-slides" id="sc-slides" aria-live="polite"><div class="sc-s on"><p class="sc-q">Calendario delle scadenze fiscali.</p><p class="sc-m">Si aggiorna da solo, ogni giorno.</p></div></div>
    <ul id="mini-scad" hidden></ul>
    <div class="sc-nav"><button type="button" id="sc-prev" aria-label="Scadenza precedente">&#8592;</button><button type="button" id="sc-next" aria-label="Scadenza successiva">&#8594;</button><a class="tp-link" href="/scadenze/">Tutte le scadenze {ARR}</a></div>
  </div>
</section>

<section class="fq" id="domande" aria-labelledby="fq-t">
  <div class="fq-l">
    <p class="tp-lab">{DOT}Domande</p>
    <h2 id="fq-t">Prima di chiamare.</h2>
    <p class="tp-small">Le domande che ci fanno più spesso al primo incontro, una per area.</p>
  </div>
  <div class="fq-r">{faq}</div>
</section>

<section class="ct" id="contatti" aria-labelledby="ct-t">
  {img('studio', '', 'ct-bg', sizes='100vw')}
  <form class="ct-card" id="modulo" name="contatti" method="POST" action="https://api.web3forms.com/submit">
    <input type="hidden" name="access_key" value="26752f22-884a-4b22-976e-b9f31f8bffcb">
    <input type="hidden" name="subject" value="Nuovo messaggio dal sito studioiempartners.it">
    <input type="hidden" name="from_name" value="Sito I&amp;M Partners">
    <input type="hidden" name="redirect" value="https://studioiempartners.it/grazie/">
    <p class="hp"><label>Non compilare questo campo <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off"></label></p>
    <p class="ct-step">{DOT}<span id="ct-sn">Passo 1 di 2</span></p>
    <div class="ct-prog"><i class="on"></i><i></i></div>
    <h2 id="ct-t">Raccontaci di cosa<br>hai bisogno.</h2>
    <fieldset class="ct-p on" data-p="1">
      <label>Nome e cognome<input name="nome" type="text" autocomplete="name" required></label>
      <label>E-mail<input name="email" type="email" autocomplete="email" required></label>
      <label>Telefono (facoltativo)<input name="telefono" type="tel" autocomplete="tel"></label>
      <p class="ct-note">Letto solo da un professionista dello studio.<br>Si riceve su appuntamento.</p>
      <button class="ct-go" type="button" data-go="2">Passo successivo {ARR}</button>
    </fieldset>
    <fieldset class="ct-p" data-p="2" hidden>
      <label>Argomento<select name="argomento"><option value="">Scegli un argomento</option>{opts}<option value="altro">Altro</option></select></label>
      <label>Il tuo caso<textarea name="messaggio" rows="4" required></textarea></label>
      <label class="ct-pv"><input name="privacy" type="checkbox" value="letta" required><span>Ho letto l’<a href="/note-legali/#privacy">informativa privacy</a> (art. 13 Reg. UE 2016/679).</span></label>
      <div class="ct-row"><button class="ct-back" type="button" data-go="1">&#8592; Indietro</button><button class="ct-go" type="submit">Invia {ARR}</button></div>
    </fieldset>
    <p class="stato" id="m-stato" role="status" hidden></p>
  </form>
</section>

</main>
''' + dati()


def applica():
    pages = sorted(str(p.relative_to(ROOT)) for p in ROOT.rglob('*.html')
                   if not str(p.relative_to(ROOT)).startswith(('_sorgenti', '.git', 'google')))
    css_p = ROOT / 'assets' / 'style.css'
    css = css_p.read_text(encoding='utf-8').split('\n/* ===== tpl: modello editoriale ===== */\n')[0]
    css = css.split('\n/* ===== tred: strato 3D ===== */\n')[0]
    css_p.write_text(css + '\n/* ===== tpl: modello editoriale ===== */\n' + (SRC / 'tpl.css').read_text(encoding='utf-8'), encoding='utf-8')
    head_add = ('<link rel="preload" href="/fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>'
                '<link rel="preload" href="/fonts/instrument-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>'
                f'<script src="/assets/tpl.js?v={ver("tpl.js")}" defer></script>')
    for fn in pages:
        p = ROOT / fn
        s = p.read_text(encoding='utf-8')
        if MARK in s:
            continue
        en = fn.startswith('en/')
        s = s.replace('</head>', head_add + '\n' + MARK + '\n</head>', 1) if '</head>' in s else s.replace('<body', MARK + head_add + '\n<body', 1)
        s = re.sub(r'<header class="top">.*?</header>', lambda m: header(en), s, count=1, flags=re.S)
        s = re.sub(r'<div class="ov" id="menu" hidden>.*?\n</div>', lambda m: menu(fn, en), s, count=1, flags=re.S)
        s = re.sub(r'\n?<div class="dock">.*?</div>', '', s, flags=re.S)
        s = re.sub(r'<footer>.*?</footer>', lambda m: footer(en) + '\n' + SHEET, s, count=1, flags=re.S)
        if fn == 'index.html':
            s = re.sub(r'<main id="contenuto">.*?</main>', lambda m: loader() + '\n' + home(), s, count=1, flags=re.S)
            s = re.sub(r'<body[^>]*>', '<body class="tp tp-is-home">', s, count=1)
        else:
            s = re.sub(r'<body[^>]*>', '<body class="tp">', s, count=1)
            m = re.search(r'(<main[^>]*>\s*)<section class="([^"]*)"', s)
            if m:
                s = s[:m.start()] + m.group(1) + f'<section class="{m.group(2)} tp-top"' + s[m.end():]
        p.write_text(s, encoding='utf-8')
    # ricerca su Google: titolo e descrizione della home
    home_p = ROOT / 'index.html'
    h = home_p.read_text(encoding='utf-8')
    TIT = 'Commercialista ad Aversa (CE) · I&amp;M Partners Commercialisti'
    DES = ("Dottori commercialisti ad Aversa (CE): consulenza fiscale e tributaria, societaria, contabilità e bilanci, "
           "internazionalizzazione, crisi d'impresa e sovraindebitamento. Studio I&amp;M Partners, si riceve su appuntamento.")
    h = re.sub(r'<title>.*?</title>', f'<title>{TIT}</title>', h, count=1, flags=re.S)
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{DES}">', h, count=1)
    h = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{TIT}">', h, count=1)
    h = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{DES}">', h, count=1)
    home_p.write_text(h, encoding='utf-8')
    sm = ROOT / 'sitemap.xml'
    if sm.exists():
        sm.write_text(re.sub(r'<lastmod>[^<]*</lastmod>', f'<lastmod>{datetime.date.today().isoformat()}</lastmod>', sm.read_text(encoding='utf-8')), encoding='utf-8')
    for fn in pages:
        p = ROOT / fn
        s = p.read_text(encoding='utf-8')
        for a in ('style.css', 'site.js', 'scadenze.js', 'strumenti.js', 'tpl.js'):
            if (ROOT / 'assets' / a).exists():
                s = re.sub(rf'/assets/{re.escape(a)}\?v=[0-9a-f]+', f'/assets/{a}?v={ver(a)}', s)
        p.write_text(s, encoding='utf-8')
    return len(pages)


if __name__ == '__main__':
    print(f'modello editoriale applicato a {applica()} pagine')
