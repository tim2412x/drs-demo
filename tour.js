import { seed } from './data.js?v=7';
import { bookingOptions, moveBooking, occupancy, person } from './model.js?v=7';
import { defaultPrice, shippingLimit, workingEstimate } from './biopack-model.js?v=7';
import { date, icon, money } from './ui.js?v=7';

const chapters = [
  { id: 'anfrage', label: 'Anfrage', question: 'Wer antwortet dem Kunden?', scope: 'BioPack · Kundenanfrage', color: 'green',
    situation: 'HelioVial braucht ein Modul, das verschlossene Probengefäße in Trays setzt. Der Kunde fragt nach Machbarkeit und Lieferzeit.',
    actor: 'daniel', mandate: 'Vertrieb', right: 'Daniel darf den Kundentermin selbst vereinbaren. Lea klärt als Fachverantwortliche, welche technischen Fragen mit dem Kunden zu lösen sind.',
    ai: 'Die KI liest die E-Mail, legt Daniels Aufgabe an und markiert die offene Schnittstelle zur Verpackungslinie.',
    act: 'Als Daniel den Termin vereinbaren', result: 'Daniel hat den Kundentermin vereinbart. Lea bringt die offenen Schnittstellenfragen mit. Beide können direkt mit dem Kunden weiterarbeiten.',
    workspace: 'Anfrage im Projekt ansehen', href: '#projekt/biopack/0' },
  { id: 'angebot', label: 'Angebot', question: 'Wer darf das Angebot freigeben?', scope: 'BioPack · Angebotsphase',
    situation: 'Daniel kalkuliert mit den Ist-Kosten zweier abgeschlossener Projekte. Der Angebotspreis bestimmt, wer den Versand freigeben darf.',
    ai: 'Die KI stellt Ist-Stunden und Materialkosten aus Helios und Lumen zusammen. Daniel und Lea prüfen, welche Arbeiten vergleichbar sind.',
    workspace: 'Referenzprojekte ansehen', href: '#archiv' },
  { id: 'konstruktion', label: 'Konstruktion', question: 'Wer gibt die Zeichnung frei?', scope: 'BioPack · Nach dem Auftrag', color: 'yellow',
    situation: 'Der Kunde hat bestellt. Lea leitet das Projekt und verantwortet zugleich den Ingenieurstandard. Nina übernimmt auf dem Whiteboard die offene Aufgabe für den Formatwechsel.',
    actor: 'emil', mandate: 'Fachliche Vertretung', right: 'Nina wählt die konstruktive Lösung im Lastenheft. Lea verantwortet Budget und Termin. Weil sie das Projekt leitet, übernimmt Emil die unabhängige Fachprüfung.',
    ai: 'Die KI bereitet aus Lastenheft und Ingenieurstandard eine Prüfliste vor. Emil prüft die Zeichnung und zeichnet die Freigabe ab.',
    act: 'Als Emil die Zeichnung freigeben', result: 'Die Fertigung kann nach der geprüften Zeichnung bauen. Emil steht für die Freigabe ein, Lea bleibt für das Projektergebnis verantwortlich.',
    workspace: 'Konstruktion im Verantwortungsverlauf', href: '#projekt/biopack/plan/8' },
  { id: 'engpass', label: 'Engpass', question: 'Wer bekommt Svens Zeit?', scope: 'Parallelaufträge · Orion und Vega', color: 'yellow',
    situation: 'Zwei Projektleitungen brauchen Sven in derselben Woche für die Inbetriebnahme. Sie haben ihre Pläne verglichen und können sich nicht auf eine Priorität einigen.',
    mandate: 'Koordinationsgremium', right: 'Das Gremium darf Einsätze zwischen den Projekten verschieben, solange die zugesagten Kundentermine halten. Eine Terminverschiebung beim Kunden müsste die Geschäftsführung freigeben.',
    ai: 'Die KI schlägt für Vega die freie Kapazität in KW 09 vor. Erst der bestätigte Beschluss verschiebt den Einsatz.',
    act: 'Als Gremium Vega auf KW 09 legen', result: 'Sven kann beide Einsätze übernehmen. Vega hält den zugesagten Kundentermin. Lea dokumentiert den gemeinsamen Beschluss für beide Projektleitungen.',
    workspace: 'Projektkalender öffnen', href: '#kalender' },
];
const levels = { green: ['Grün', 'Selbst entscheiden'], yellow: ['Gelb', 'Fachlich abstimmen'], red: ['Rot', 'Geschäftsführung'] };
const lowerPrice = 82000;
export const tourPages = chapters.map(item => item.id);
export const freshTour = () => ({ price: defaultPrice, done: [] });
const tourStore = 'ta-kurzfuehrung-1';

export function loadTour() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(tourStore));
    return { price: saved?.price === lowerPrice ? lowerPrice : defaultPrice, done: tourPages.filter(id => saved?.done?.includes(id)) };
  } catch { return freshTour(); }
}

export function storeTour(tour) {
  try { sessionStorage.setItem(tourStore, JSON.stringify(tour)); } catch { /* The tour also works in memory. */ }
}

export function changeTourPrice(tour, amount) {
  if (![defaultPrice, lowerPrice].includes(amount) || tour.price === amount) return;
  tour.price = amount;
  tour.done = tour.done.filter(id => id !== 'angebot');
}

const arrow = () => icon('chevron', 17);
const route = (id) => '#demo/' + id;
const priceNeedsApproval = (tour) => tour.price > shippingLimit;

function chapterFor(id, tour) {
  const item = chapters.find(row => row.id === id) || chapters[0];
  if (item.id !== 'angebot') return item;
  const high = priceNeedsApproval(tour);
  return { ...item, color: high ? 'red' : 'green', actor: high ? 'robin' : 'daniel', mandate: high ? 'Geschäftsführung' : 'Vertrieb',
    right: high ? 'Der Preis liegt über Daniels Freigabegrenze. Robin prüft Kalkulation und Risiko und entscheidet über die Freigabe. Daniel bleibt der Ansprechpartner des Kunden.'
      : 'Der Preis liegt in Daniels Freigaberahmen. Er prüft die Kalkulation und darf das Angebot selbst für den Versand freigeben.',
    act: high ? 'Als Robin das Angebot freigeben' : 'Als Daniel das Angebot freigeben',
    result: high ? 'Robin hat die Ausnahme geprüft. Daniel kann das Angebot versenden. Bei der Geschäftsführung lag allein die Preisfreigabe.'
      : 'Daniel hat den Versand selbst freigegeben. Der vereinbarte Preisrahmen erspart dem Vertrieb eine Rückfrage bei der Geschäftsführung.' };
}

function signal(color, label = levels[color][1]) {
  return `<span class="tour-signal ${color}"><i aria-hidden="true"></i>${levels[color][0]} · ${label}</span>`;
}

function identity(id, name, job) {
  const member = id && person(id);
  return `<div class="tour-person"><span class="tour-initials" aria-hidden="true">${member?.initials || icon('people', 23)}</span><div><strong>${member?.name || name}</strong><span>${job}</span></div></div>`;
}

function diagramTitle(label) {
  return `<div class="tour-figure-title"><span class="tour-figure-mark"></span>${label}</div>`;
}

function inquiryDiagram(done) {
  return diagramTitle('Vom Posteingang zum Kundentermin') +
    `<div class="tour-letter"><div><span class="tour-envelope" aria-hidden="true">✉</span><strong>HelioVial Biotech</strong><small>08:42</small></div>
    <p>„Können Sie uns ein Konzept, eine grobe Lieferzeit und ein Angebot nennen?“</p><small>Auszug der fiktiven Kundenanfrage</small></div>
    <div class="tour-connector"><i></i>Aufgabe automatisch zugeordnet</div>
    <div class="tour-assignment">${identity('daniel', '', 'verantwortet die Kundenanfrage')}<span class="tour-tag">${done ? 'Termin vereinbart' : 'Übernommen'}</span></div>`;
}

function offerDiagram(tour) {
  const plan = workingEstimate(seed);
  const high = priceNeedsApproval(tour);
  const ceiling = Math.ceil(Math.max(defaultPrice, shippingLimit) / 10000) * 10000;
  return diagramTitle('Vom Erfahrungswert zur Freigabe') + `<div class="tour-estimate">
    <div><small>Geplante Projektkosten</small><strong>${money(plan.budget)}</strong></div><p>Aus den Ist-Daten von <b>Helios</b> und <b>Lumen</b>, inklusive Reserve</p></div>
    <div class="tour-price-switch" role="group" aria-label="Angebotspreis ausprobieren">${[lowerPrice, defaultPrice].map(amount =>
      `<button type="button" data-action="tour-price" data-price="${amount}" aria-pressed="${amount === tour.price}">${money(amount)}</button>`).join('')}</div>
    <div class="tour-price-meter"><span style="width:${tour.price / ceiling * 100}%"></span><i style="left:${shippingLimit / ceiling * 100}%"></i></div>
    <div class="tour-meter-key"><strong>${money(Math.abs(tour.price - shippingLimit))} ${high ? 'über' : 'unter'} der Grenze</strong><small>Vertrieb bis ${money(shippingLimit)}</small></div>`;
}

function constructionDiagram(done) {
  const lead = seed.organization.areas.engineering.lead;
  const deputy = seed.organization.areas.engineering.deputy;
  return diagramTitle('Drei Rollen an einer Zeichnung') + `<div class="tour-roleflow">
    <div>${identity(lead, '', 'Projektleitung · setzt Ziel, Termin und Budget')}</div>
    <div>${identity('nina', '', 'Konstruktion · übernimmt und zeichnet')}</div>
    <div class="focused">${identity(deputy, '', 'Fachliche Vertretung · prüft unabhängig')}</div></div>
    <p class="tour-figure-note">${icon(done ? 'check' : 'info', 16)}${done ? 'Zeichnung für die Fertigung freigegeben' : 'Prüfpunkt vor Übergabe an die Fertigung'}</p>`;
}

function capacityDiagram(done) {
  const snapshot = structuredClone(seed);
  const vega = snapshot.bookings.find(item => item.id === 'vega-site');
  moveBooking(snapshot, vega, 6);
  const target = bookingOptions(snapshot, vega).find(week => week.index === 7);
  if (done && target) moveBooking(snapshot, vega, target.index);
  const row = week => {
    const { hours, capacity } = occupancy(snapshot, week, ['sven'], false);
    return `<div class="tour-load"><div><b>KW 0${week + 2}</b><strong>${hours} / ${capacity} h</strong></div><div class="tour-load-bar"><i style="width:${Math.min(100, hours / 50 * 100)}%" class="${hours > capacity ? 'over' : ''}"></i><b style="left:${capacity / 50 * 100}%"></b></div></div>`;
  };
  return diagramTitle('Sven Adler · Inbetriebnahme') + `<div class="tour-loads">${row(6)}${row(7)}</div>
    <div class="tour-graph-legend"><i></i> Wochenkapazität 40 h</div>
    <div class="tour-week-note"><b>${done ? 'Vega in KW 09' : 'Zwei Einsätze in KW 08'}</b><small>${done ? '24 h Einsatz und 16 h Übergabe. Kundenzusage bis ' + date(snapshot.projects.find(p => p.id === vega.project).due) + '.' : 'Orion und Vega benötigen Sven jeweils 24 Stunden.'}</small></div>`;
}

function masthead() {
  return `<header class="tour-top"><div><a class="tour-brand" href="#demo"><img src="./favicon.svg" alt=""><strong>Thomas Automation</strong></a>
    <a class="tour-workspace" href="#dashboard">${icon('dashboard', 16)} Arbeitsbereich öffnen ${arrow()}</a></div></header>`;
}

function chaptersNav(current, tour) {
  return `<nav class="tour-nav" aria-label="Stationen der Kurzführung">${chapters.map((item, index) => {
    const done = tour.done.includes(item.id);
    return `<a href="${route(item.id)}" ${current === item.id ? 'aria-current="step"' : ''}>
      <span class="tour-index">${done ? icon('check', 14) : index + 1}</span>${item.label}${done ? '<span class="tour-sr">, vorgeführt</span>' : ''}</a>`;
  }).join('')}<a href="#demo/bilanz" ${current === 'bilanz' ? 'aria-current="step"' : ''}><span class="tour-index">${icon('activity', 15)}</span>Fazit</a></nav>`;
}

function conclusion(tour) {
  const high = priceNeedsApproval(tour);
  const delegated = high ? 3 : 4;
  const rows = [
    ['green', 'Kundentermin vereinbaren', 'Daniel Schwarz', 'Vertrieb kann den nächsten Schritt direkt mit dem Kunden klären.'],
    [high ? 'red' : 'green', 'Angebot freigeben', high ? 'Robin Weber' : 'Daniel Schwarz', `${money(tour.price)} liegen ${high ? 'über' : 'unter'} der Grenze von ${money(shippingLimit)}.`],
    ['yellow', 'Zeichnung freigeben', 'Emil Braun', 'Die Fertigung erhält ein unabhängig geprüftes Ergebnis.'],
    ['yellow', 'Einsatz priorisieren', 'Koordinationsgremium', 'Beide Aufträge passen in Svens Kalender. Die Kundenzusagen halten.'],
  ];
  return `<section class="tour-card tour-recap"><div class="tour-recap-lead"><div class="tour-kicker">Entscheidungswege im Beispiel</div><h2>${delegated} von 4</h2><p>Entscheidungen liegen bei Team, Fachverantwortung oder Gremium.</p>
    <div class="tour-recap-chart"><span class="tour-donut" style="--pct:${delegated*25}%"><b>${delegated*25} %</b></span><span><b>${delegated} im Betrieb</b><small>${4-delegated} bei der Geschäftsführung</small></span></div><small>Beispiel mit einem Angebotspreis von ${money(tour.price)}</small></div>
    <div class="tour-recap-list">${rows.map(([level, title, who, impact]) => `<div><i class="tour-dot ${level}"></i><div><h3>${title}</h3><span>${who} · ${impact}</span></div></div>`).join('')}</div></section>
    <section class="tour-transfer"><div><div class="tour-kicker">Frage für Ihr Unternehmen</div><h2>Welche dieser Entscheidungen landet heute bei Ihrer Geschäftsführung?</h2></div><button type="button" class="btn" data-action="tour-restart">${icon('reset')} Neu vorführen</button></section>
    <div class="tour-explore"><a href="#projekt/biopack/0">BioPack von Anfrage bis Abnahme ${arrow()}</a><a href="#projekt/biopack/finance">Projektkosten und Termine ${arrow()}</a><a href="#projekt/biopack/plan/8">Verantwortung im Projektverlauf ${arrow()}</a></div>`;
}

export function tourView(id, tour) {
  const current = id === 'bilanz' ? id : tourPages.includes(id) ? id : tourPages[0];
  const item = chapterFor(current, tour);
  const idx = tourPages.indexOf(current);
  const done = tour.done.includes(current);
  const figure = { anfrage: () => inquiryDiagram(done), angebot: () => offerDiagram(tour), konstruktion: () => constructionDiagram(done), engpass: () => capacityDiagram(done) };
  const page = current === 'bilanz' ? conclusion(tour) :
    `<article class="tour-card"><div class="tour-figure">${figure[current]()}</div><div class="tour-decision">
    <div class="tour-scope">${item.scope}</div><h2>${item.question}</h2><p class="tour-situation">${item.situation}</p>
    <div class="tour-authority">${signal(item.color, current === 'engpass' ? 'Gemeinsam priorisieren' : undefined)}
    ${identity(item.actor, item.mandate, item.actor ? item.mandate : 'Eine Entscheidung für beide Projekte')}<p>${item.right}</p></div>
    <div class="tour-resolution" aria-live="polite">${done ? `<p>${icon('check', 19)}<span>${item.result}</span></p>` : ''}</div>
    <div class="tour-controls">${done ? `<a class="tour-primary" href="${route(tourPages[idx + 1] || 'bilanz')}">${idx === 3 ? 'Fazit ansehen' : 'Weiter zur Station ' + (idx + 2)} ${arrow()}</a>` :
       `<button type="button" class="tour-primary" data-action="tour-confirm" data-id="${current}">${item.act} ${arrow()}</button>`}</div></div>
    <footer class="tour-card-foot"><div>${icon('sparkle', 17)}<p><b>KI-Simulation</b> ${item.ai}</p></div><a href="${item.href}">${item.workspace} ${arrow()}</a></footer></article>`;
  return `<div class="tour-shell">${masthead()}<main id="content" class="tour-main" tabindex="-1">
    <header class="tour-intro"><div><div class="tour-kicker">Shared Leadership im Sondermaschinenbau</div><h1>${current === 'bilanz' ? 'Was gewinnt der Betrieb?' : 'Wer entscheidet hier?'}</h1>
    <p>${current === 'bilanz' ? 'Jede Entscheidung hat eine zuständige Rolle. Die Geschäftsführung setzt den Rahmen und übernimmt die Ausnahmen.' : 'Das Team organisiert die Arbeit. Fachleute sichern die Qualität. Die Geschäftsführung setzt den Rahmen und entscheidet über Ausnahmen.'}</p></div><aside class="tour-key" aria-label="Entscheidungsampel"><strong>Entscheidungsampel</strong><div><i class="tour-dot green"></i>Grün · Eigenes Mandat</div><div><i class="tour-dot yellow"></i>Gelb · Fachprüfung oder Gremium</div><div><i class="tour-dot red"></i>Rot · Geschäftsführung</div></aside></header>
    <div class="tour-path-title"><strong>Kurzführung</strong><span>4 Entscheidungen · ca. 3 Minuten</span>${tour.done.length && current !== 'bilanz' ? '<button data-action="tour-restart" type="button">Neu starten</button>' : ''}</div>
    ${chaptersNav(current, tour)}${page}<p class="tour-footnote">Fiktive Fallbeispiele · In der Kurzführung können Sie Entscheidungen beliebig oft durchspielen.</p>
    </main></div>`;
}
