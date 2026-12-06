import { T, esc, es, ROOT, pk, mark, award, photos, photoSrc, playerName } from "../../site/kit.js?v=15";
import { LANDS, RIDES } from "./lands.js?v=3";
const root = document.getElementById("root");
const L = (a, b) => `<li>${T(a, b)}</li>`;
const card = (h, body, extra = "") => `<article class="card plan-card"${extra}><h3>${h}</h3>${body}</article>`;
const link = (u, t) => `<a href="${u}" target="_blank" rel="noopener"><strong>${t}</strong></a>`;
const day14 = new Date("2027-07-14T12:00:00Z").toLocaleDateString(es ? "es-ES" : "en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });

/* ---------- 1. The plan ---------- */
const plan = `<section class="block"><div class="plan-list">
${card(T("Our Disneyland day", "Nuestro día de Disneyland"), `<p class="hk-big"><strong>${esc(day14)}</strong> <span class="muted">(${T("maybe", "quizá")})</span></p>
<ul>${L("We land in Hong Kong on 13 July at 18:25, so the 14th is our first full day. Everyone may be tired: keep a back-up day.", "Aterrizamos en Hong Kong el 13 de julio a las 18:25, así que el 14 es nuestro primer día completo. Puede que estemos cansados: dejamos un día de reserva.")}
${L("Back-up days: 15, 16 or 17 July (we fly home on the evening of the 17th). The 15th and 16th may be busier.", "Días de reserva: 15, 16 o 17 de julio (volamos a casa la tarde del 17). El 15 y el 16 pueden estar más llenos.")}
${L("Why the 14th? We think it will be quieter than the 15th and 16th, which could be school holidays. We have NOT checked this. Hong Kong local schools often start their summer break around mid-July; the exact 2027 date was not published in what we found. International schools finish in late June. Check the school calendar before buying.", "¿Por qué el 14? Creemos que estará más tranquilo que el 15 y el 16, que podrían ser vacaciones escolares. NO lo hemos comprobado. Los colegios locales de Hong Kong suelen empezar las vacaciones de verano hacia mediados de julio; la fecha exacta de 2027 no estaba publicada en lo que encontramos. Los colegios internacionales acaban a finales de junio. Mira el calendario escolar antes de comprar.")}</ul>`, ' data-who="rainbow"')}
${card(T("Getting there", "Cómo llegar"), `<ul>${L("By MTR (the underground train): take the Tung Chung line to Sunny Bay, then change to the short Disneyland Resort line. It has Mickey-shaped windows!", "En MTR (el metro): línea Tung Chung hasta Sunny Bay y allí cambia a la corta línea Disneyland Resort. ¡Tiene ventanas con forma de Mickey!")}
${L("Get an Octopus card or use a contactless card for the MTR.", "Consigue una tarjeta Octopus o usa una tarjeta sin contacto para el MTR.")}
${L("Aim to arrive 30 minutes before the park opens. The first hour is the quietest.", "Intenta llegar 30 minutos antes de la apertura. La primera hora es la más tranquila.")}</ul><p class="muted">${T("Check the official site for opening hours on the day.", "Mira la web oficial para el horario de ese día.")}</p>`)}
</div></section>`;

/* ---------- 2. Tickets and deals ---------- */
const deals = `<section class="block" id="deals"><h2>${T("Tickets and deals", "Entradas y ofertas")}</h2>
<div class="plan-list">
${card(T("Where to look", "Dónde buscar"), `<ul>
<li>${link("https://www.hongkongdisneyland.com/", T("Official Hong Kong Disneyland site", "Web oficial de Disneyland Hong Kong"))} — ${T("official ticket prices by date, hours and the park map.", "precios oficiales por fecha, horarios y mapa del parque.")}</li>
<li>${link("https://www.klook.com/", "Klook")} — ${T("often has small discounts and flexible tickets.", "suele tener pequeños descuentos y entradas flexibles.")}</li>
<li>${link("https://www.kkday.com/", "KKday")} — ${T("compare with Klook for the same date.", "compara con Klook para la misma fecha.")}</li>
<li>${link("https://www.trip.com/", "Trip.com")} — ${T("sometimes has percentage-off promotions.", "a veces tiene promociones de porcentaje de descuento.")}</li>
</ul><p class="muted">${T("We cannot check live prices from here. Search for “Hong Kong Disneyland” on each site and pick 14 July.", "Desde aquí no podemos ver precios en vivo. Busca «Hong Kong Disneyland» en cada web y elige el 14 de julio.")}</p>`)}
${card(T("How to save money", "Cómo ahorrar"), `<ul>
${L("Prices change by date: quiet days are cheaper than holiday days. That is another reason to pick a quiet day.", "Los precios cambian según la fecha: los días tranquilos son más baratos que los festivos. Otra razón para elegir un día tranquilo.")}
${L("Children aged 3 to 11 pay a lower price. Under 3 is usually free (Sergio): check this on the official site.", "Los niños de 3 a 11 años pagan menos. Los menores de 3 suelen entrar gratis (Sergio): compruébalo en la web oficial.")}
${L("Compare the same date on the official site and on 2 or 3 resellers, with the total in the same currency.", "Compara la misma fecha en la web oficial y en 2 o 3 revendedores, con el total en la misma moneda.")}
${L("Choose tickets with free cancellation or free date change, because plans can move.", "Elige entradas con cancelación o cambio de fecha gratis, porque los planes pueden moverse.")}
${L("Look for bank or credit-card offers, hotel packages and first-time-user coupons.", "Busca ofertas de bancos y tarjetas de crédito, paquetes con hotel y cupones para nuevos usuarios.")}
${L("Tickets usually go on sale some months ahead. Buy only from the official site or a well-known reseller.", "Las entradas suelen salir a la venta con algunos meses de antelación. Compra solo en la web oficial o en un revendedor conocido.")}</ul>
<p class="muted">${T("Old guides quoted about HK$450 to HK$650 for a one-day ticket depending on age and date. Those are NOT 2027 prices.", "Guías antiguas daban unos 450 a 650 HK$ por una entrada de un día según edad y fecha. NO son precios de 2027.")}</p>`)}
</div></section>`;

/* ---------- 3. Make the most of the day ---------- */
const tips = `<section class="block" id="tips"><h2>${T("Planning the day", "Planificar el día")}</h2>
<div class="plan-list">
${card(T("Before the day", "Antes del día"), `<div id="prep"></div>`)}
${card(T("On the day", "El mismo día"), `<ul>
${L("Go straight to the rides Leo wants most while the queues are short. Do the rest later.", "Ve primero a las atracciones que más quiere Leo mientras las colas son cortas. Lo demás, después.")}
${L("Use the official Hong Kong Disneyland app to see queue times and show times. Download it before we leave home.", "Usa la app oficial de Disneyland Hong Kong para ver las colas y los horarios de los espectáculos. Descárgala antes de salir de casa.")}
${L("There is a paid fast-pass service called Premier Access. It costs extra: check on the day if it is worth it.", "Hay un servicio de pase rápido de pago llamado Premier Access. Cuesta extra: mira ese día si merece la pena.")}
${L("Eat lunch early (11:00) or late (14:00) to avoid the busiest time.", "Come pronto (11:00) o tarde (14:00) para evitar la hora más llena.")}
${L("Take a quiet break in the middle of the day: shade, a drink, a rest. Sergio and Leo will have more fun.", "Haz un descanso tranquilo a mitad del día: sombra, algo de beber y descansar. Sergio y Leo se divertirán más.")}
${L("Rides have height limits. Measure Leo before we go and check each ride on the app or official site.", "Las atracciones tienen límite de altura. Mide a Leo antes de ir y mira cada atracción en la app o la web oficial.")}
${L("Stay for the parade or the evening show if everyone still has energy. If not, go home happy.", "Quédate al desfile o al espectáculo de la noche si todos tienen energía. Si no, vuelve contento.")}</ul>`)}
${card(T("What to take", "Qué llevar"), `<div id="pack"></div>`)}
</div></section>`;

/* ---------- 4. Leo's lists: tick it and write the date ---------- */
const trk = (id, h, lede, extra = "") => `<section class="block" id="${id}"><h2>${h}</h2><p class="lede">${lede}</p><article class="card plan-card"><div class="mv-bar" aria-hidden="true"><span id="${id}-fill"></span></div><p id="${id}-txt" class="muted" role="status"></p><ul class="mv-list" id="${id}-list"></ul>
<form id="${id}-form" class="cluster"><label class="visually-hidden" for="${id}-new">${T("Add your own", "Añade el tuyo")}</label><input id="${id}-new" type="text" maxlength="80" placeholder="${T("Add your own", "Añade el tuyo")}"> <button class="btn" type="submit">${T("Add", "Añadir")}</button></form>${extra}</article></section>`;
const learn = trk("learnlist", T("Things Leo can learn before Disneyland", "Cosas que Leo puede aprender antes de Disneyland"), T("Tick each one when it is done and write the date. About 6 months to prepare makes the day much more magical!", "Marca cada una cuando esté hecha y escribe la fecha. ¡Unos 6 meses de preparación hacen el día mucho más mágico!"));
const movies = trk("movies", T("Leo's movies to watch before Disneyland", "Las películas de Leo antes de Disneyland"), T("This is Leo's own list, written by Leo. Tick a movie when it has been watched and the date is saved. Finish them before we fly on 7 June!", "Esta es la lista de Leo, escrita por él. Marca una película cuando se haya visto y se guarda la fecha. ¡Acábalas antes de volar el 7 de junio!"));
const more = trk("moremovies", T("More movies that help (suggested)", "Más películas que ayudan (sugerencias)"), T("These are not on Leo's list, but each one helps with something in the park. Tick and date them too.", "Estas no están en la lista de Leo, pero cada una ayuda con algo del parque. Márcalas y ponles fecha también."));
const books = trk("books", T("Books to read or listen to (suggested)", "Libros para leer o escuchar (sugerencias)"), T("Read together or listen to the audiobook. Your library can help.", "Leedlos juntos o escuchad el audiolibro. La biblioteca puede ayudar."));
const walk = `<section class="block" id="walk"><h2>${T("Game: walk round Disneyland in 3D", "Juego: pasea por Disneyland en 3D")}</h2>
<article class="card plan-card"><p>${T("Walk around a make-believe Disneyland as Leo. Walk into each land to learn about it and collect its stamp. Missions ask you to find a land. You cannot lose, and a wrong land just teaches you something!", "Pasea por un Disneyland de mentira como Leo. Entra en cada zona para aprender sobre ella y conseguir su sello. Las misiones te piden encontrar una zona. ¡No puedes perder, y si te equivocas de zona aprendes algo!")}</p>
<p><button class="btn btn--signal" id="walkstart" type="button">${T("Start walking", "Empezar a pasear")}</button></p><div id="walkhost"></div>
<p class="muted">${T("Needs a phone, tablet or computer with 3D graphics. The 3D game uses models by Kenney (CC0). It has a Pause button and a mute button. Nothing flashes.", "Necesita un móvil, tableta u ordenador con gráficos 3D. El juego usa modelos de Kenney (CC0). Tiene botón de pausa y de silencio. Nada parpadea.")}</p></article></section>`;

/* ---------- 5. The map game ---------- */
const game = `<section class="block" id="game"><h2>${T("Game: learn the park map", "Juego: aprende el mapa del parque")}</h2>
<article class="card plan-card"><p>${T("The park has different lands. Tap a land to see what is there. Then play the mission game: where would you go? You cannot lose. A wrong tap just shows you something new!", "El parque tiene varias zonas. Toca una zona para ver qué hay. Luego juega a las misiones: ¿adónde irías? No puedes perder. ¡Si te equivocas, descubres algo nuevo!")}</p>
<p><button class="btn btn--signal" id="gmstart" type="button">${T("Start the missions", "Empezar las misiones")}</button> <span id="gmscore" class="muted" role="status"></span></p>
<div id="gmprompt" class="callout" hidden></div>
<div class="dmap" id="dmap" role="group" aria-label="${T("Simplified map of the park", "Mapa simplificado del parque")}"></div>
<div id="gminfo" class="card" role="status" aria-live="polite"><p class="muted">${T("Tap a land.", "Toca una zona.")}</p></div>
<p class="muted">${T("This picture is simplified and not to scale. Rides can close for repairs or change; new Marvel and Pixar attractions are planned. Always check the official park map and app.", "Este dibujo es simplificado y sin escala. Las atracciones pueden cerrar por mantenimiento o cambiar; hay nuevas atracciones de Marvel y Pixar previstas. Mira siempre el mapa y la app oficiales.")}</p></article></section>`;
const credit = `<section class="block"><p class="muted">${T("Photo: see the", "Foto: mira los")} <a href="../../credits/">${T("credits page", "créditos")}</a>. ${T("Disney, Hong Kong Disneyland and all character names are trademarks of their owners. This is a private family page, not made by or connected with Disney.", "Disney, Hong Kong Disneyland y todos los nombres de personajes son marcas de sus propietarios. Esta es una página familiar privada, sin relación con Disney.")}</p></section>`;
root.innerHTML = `<div id="hero"></div>` + plan + deals + tips + learn + movies + more + books + walk + game + credit;

photos().then(ps => { const p = (Array.isArray(ps) ? ps : ps.photos).find(x => x.id === "hk-disney"); if (p) document.getElementById("hero").innerHTML = `<section class="block"><div class="zw"><img class="kb" src="${photoSrc(p)}" alt="${esc(es ? p.caption_es : p.caption)}" style="width:100%;max-height:22rem;object-fit:cover;border-radius:1rem"></div></section>`; }).catch(() => {});

/* ---------- generic tick lists (shared by the whole family, saved on this device) ---------- */
function checklist(el, key, items) {
  const saved = () => { try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch { return {}; } };
  el.innerHTML = `<ul class="checks">${items.map((t, i) => `<li><label><input type="checkbox" data-i="${i}"> <span>${T(t[0], t[1])}</span></label></li>`).join("")}</ul>`;
  const s = saved(); el.querySelectorAll("input").forEach(c => { c.checked = !!s[c.dataset.i]; });
  el.addEventListener("change", e => { const c = e.target; if (c.matches("input")) { const v = saved(); v[c.dataset.i] = c.checked; localStorage.setItem(key, JSON.stringify(v)); } });
}
checklist(document.getElementById("prep"), "spain27-disney-prep", [
  ["Buy the tickets (free cancellation) for the day we choose", "Comprar las entradas (cancelación gratis) para el día elegido"],
  ["Download the official Hong Kong Disneyland app", "Descargar la app oficial de Disneyland Hong Kong"],
  ["Check opening hours and show times for the day", "Mirar el horario y los espectáculos de ese día"],
  ["Choose Leo's top 5 attractions together", "Elegir juntos las 5 atracciones favoritas de Leo"],
  ["Measure Leo and Sergio and check ride height limits", "Medir a Leo y a Sergio y mirar los límites de altura"],
  ["Watch the movies on Leo's list", "Ver las películas de la lista de Leo"],
  ["Play the map game", "Jugar al juego del mapa"],
  ["Get an Octopus card or check contactless payment", "Conseguir una tarjeta Octopus o comprobar el pago sin contacto"],
  ["Check the weather forecast the evening before", "Mirar la previsión del tiempo la noche anterior"]]);
checklist(document.getElementById("pack"), "spain27-disney-pack", [
  ["Tickets on the phone (and a screenshot, in case there is no signal)", "Entradas en el móvil (y una captura por si no hay cobertura)"],
  ["Sun cream, hats and sunglasses", "Crema solar, gorras y gafas de sol"],
  ["Reusable water bottles (there are places to fill them)", "Botellas de agua reutilizables (hay sitios para rellenarlas)"],
  ["Light rain ponchos or a small umbrella", "Chubasqueros ligeros o un paraguas pequeño"],
  ["Very comfortable shoes and a spare T-shirt", "Zapatos muy cómodos y una camiseta de repuesto"],
  ["Power bank and charging cable", "Batería externa y cable de carga"],
  ["Small snacks, wet wipes and tissues", "Snacks pequeños, toallitas y pañuelos"],
  ["Pushchair for Sergio (or hire one at the park: check)", "Cochecito para Sergio (o alquilar uno en el parque: comprobar)"],
  ["Cash in HK dollars and a card", "Dinero en dólares de Hong Kong y una tarjeta"],
  ["Medicines and a small first-aid kit", "Medicinas y un pequeño botiquín"],
  ["A small bag for each person, and a meeting place if we get separated", "Una mochila pequeña por persona y un punto de encuentro por si nos separamos"],
  ["A contact phone number written on Leo's wrist or card", "Un teléfono de contacto escrito en la muñeca o en una tarjeta de Leo"]]);

/* ---------- dated tick lists (per player) ---------- */
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
function tracker(id, base, items) {
  const KEY = pk("spain27-disney-" + base);
  const get = () => { try { return Object.assign({ done: {}, extra: [], removed: [] }, JSON.parse(localStorage.getItem(KEY))); } catch { return { done: {}, extra: [], removed: [] }; } };
  const put = d => localStorage.setItem(KEY, JSON.stringify(d));
  const list = document.getElementById(id + "-list");
  const all = d => items.filter(x => !d.removed.includes(x[0])).concat(d.extra.map(t => [t, t, t, "", ""]));
  const draw = () => {
    const d = get(), a = all(d), n = a.filter(x => d.done[x[0]]).length;
    list.innerHTML = a.map(x => `<li><label><input type="checkbox" data-k="${esc(x[0])}"${d.done[x[0]] ? " checked" : ""}> <span>${esc(T(x[1], x[2]))}${x[3] ? ` <span class="muted">${esc(T(x[3], x[4]))}</span>` : ""}</span></label>
<span class="mv-date"><label class="visually-hidden" for="${id}-d-${esc(x[0])}">${T("Date done", "Fecha")}</label><input type="date" id="${id}-d-${esc(x[0])}" data-d="${esc(x[0])}" value="${esc(d.done[x[0]] && d.done[x[0]] !== true ? d.done[x[0]] : "")}"${d.done[x[0]] ? "" : " disabled"}> <button type="button" class="btn btn--small" data-rm="${esc(x[0])}" aria-label="${T("Remove", "Quitar")} ${esc(T(x[1], x[2]))}">×</button></span></li>`).join("");
    document.getElementById(id + "-fill").style.width = (a.length ? Math.round(100 * n / a.length) : 0) + "%";
    document.getElementById(id + "-txt").textContent = a.length && n === a.length ? T(`All ${a.length} done. Well done!`, `¡Las ${a.length} hechas! ¡Muy bien!`) : T(`${n} of ${a.length} done. ${a.length - n} to go.`, `${n} de ${a.length} hechas. Faltan ${a.length - n}.`);
    return { a, n };
  };
  draw();
  list.addEventListener("change", e => { const c = e.target, d = get();
    if (c.dataset.k !== undefined) { const k = c.dataset.k; if (c.checked) { d.done[k] = d.done[k] && d.done[k] !== true ? d.done[k] : today(); mark("found", "dt-" + base + "-" + k, 1); } else delete d.done[k]; put(d); const r = draw(); if (r.a.length && r.n === r.a.length) mark("missions", "disney-" + base, 10); }
    else if (c.dataset.d !== undefined) { d.done[c.dataset.d] = c.value || today(); put(d); draw(); } });
  list.addEventListener("click", e => { const b = e.target.closest("[data-rm]"); if (!b) return; const d = get(), k = b.dataset.rm; if (items.some(x => x[0] === k)) d.removed.push(k); else d.extra = d.extra.filter(x => x !== k); delete d.done[k]; put(d); draw(); });
  document.getElementById(id + "-form").addEventListener("submit", e => { e.preventDefault(); const i = document.getElementById(id + "-new"), v = i.value.trim(); if (!v) return; const d = get(); if (!d.extra.includes(v) && !items.some(x => x[0] === v)) d.extra.push(v); put(d); i.value = ""; draw(); });
}
tracker("movies", "movies", [
  ["toystory", "Toy Story", "Toy Story", "(and then the next ones)", "(y luego las siguientes)"], ["mickey", "Mickey Mouse (cartoons)", "Mickey Mouse (dibujos animados)"], ["cinderella", "Cinderella", "La Cenicienta"], ["lionking", "The Lion King", "El Rey León"],
  ["snowwhite", "Snow White", "Blancanieves"], ["frozen", "Frozen", "Frozen"], ["spiderman", "Spider-Man", "Spider-Man", "(a Marvel hero)", "(un héroe de Marvel)"], ["batman", "Batman", "Batman", "(not a Disney movie, but it is on Leo's list)", "(no es de Disney, pero está en la lista de Leo)"],
  ["ironman", "Iron Man", "Iron Man", "(there is an Iron Man ride!)", "(¡hay una atracción de Iron Man!)"], ["hulk", "Hulk", "Hulk"], ["moana", "Moana", "Vaiana"], ["zootopia", "Zootopia", "Zootrópolis"], ["pooh", "Winnie the Pooh", "Winnie the Pooh"],
  ["sleeping", "Sleeping Beauty", "La Bella Durmiente"], ["peterpan", "Peter Pan", "Peter Pan"], ["beauty", "Beauty and the Beast", "La Bella y la Bestia"], ["dumbo", "Dumbo", "Dumbo"], ["tangled", "Tangled", "Enredados"], ["encanto", "Encanto", "Encanto"],
  ["bighero", "Big Hero 6", "Big Hero 6"], ["tarzan", "Tarzan", "Tarzán"], ["aladdin", "Aladdin", "Aladdín"], ["monsters", "Monsters, Inc.", "Monstruos, S.A."], ["brave", "Brave", "Indomable"], ["coco", "Coco", "Coco"]]);
tracker("moremovies", "more", [
  ["toy2", "Toy Story 2, 3 and 4", "Toy Story 2, 3 y 4", "for Toy Story Land", "para Toy Story Land"], ["frozen2", "Frozen II", "Frozen II", "for World of Frozen", "para World of Frozen"], ["mulan", "Mulan", "Mulan", "a story from China, near Hong Kong", "una historia de China, cerca de Hong Kong"],
  ["jungle", "The Jungle Book", "El libro de la selva", "for Adventureland", "para Adventureland"], ["alice", "Alice in Wonderland", "Alicia en el país de las maravillas", "the tea cups ride", "la atracción de las tazas"], ["antman", "Ant-Man", "Ant-Man", "there is an Ant-Man ride", "hay una atracción de Ant-Man"],
  ["nemo", "Finding Nemo", "Buscando a Nemo"], ["insideout", "Inside Out", "Del revés"], ["incredibles", "The Incredibles", "Los Increíbles"], ["lilo", "Lilo and Stitch", "Lilo y Stitch"], ["up", "Up", "Up"], ["wallie", "WALL-E", "WALL-E", "robots and space", "robots y espacio"],
  ["ralph", "Wreck-It Ralph", "Rompe Ralph"], ["pinocchio", "Pinocchio", "Pinocho"]]);
tracker("books", "books", [
  ["pooh-b", "Winnie-the-Pooh by A. A. Milne", "Winnie the Pooh de A. A. Milne"], ["peterpan-b", "Peter Pan (a children's edition)", "Peter Pan (edición infantil)"], ["alice-b", "Alice's Adventures in Wonderland (a children's edition)", "Alicia en el país de las maravillas (edición infantil)"],
  ["jungle-b", "The Jungle Book by Rudyard Kipling (a children's edition)", "El libro de la selva de Rudyard Kipling (edición infantil)"], ["frozen-b", "A Frozen storybook", "Un cuento de Frozen"], ["lion-b", "A Lion King storybook", "Un cuento de El Rey León"],
  ["walt-b", "A children's book about Walt Disney (for example “Who Was Walt Disney?”)", "Un libro infantil sobre Walt Disney (por ejemplo «Who Was Walt Disney?»)"], ["hk-b", "A children's book about Hong Kong", "Un libro infantil sobre Hong Kong"], ["coaster-b", "A kids' science book about how roller coasters work", "Un libro infantil de ciencia sobre cómo funcionan las montañas rusas"]]);
tracker("learnlist", "learn", [
  ["l-lands", "Learn the names of the lands (play the map game)", "Aprender los nombres de las zonas (jugar al juego del mapa)"], ["l-walk", "Walk the 3D park and collect all the stamps", "Pasear por el parque en 3D y conseguir todos los sellos"], ["l-top5", "Choose your top 5 attractions and say why", "Elegir tus 5 atracciones favoritas y decir por qué"],
  ["l-canto", "Say hello (“nei hou”) and thank you (“m goi”) in Cantonese", "Saludar («nei hou») y dar las gracias («m goi») en cantonés"], ["l-mtr", "Learn how we get there: MTR Tung Chung line, change at Sunny Bay", "Aprender cómo llegamos: MTR línea Tung Chung, cambio en Sunny Bay"],
  ["l-queue", "Practise waiting in a line patiently, with no screen", "Practicar esperar en una cola con paciencia, sin pantalla"], ["l-songs", "Learn 5 Disney songs to sing in the queues", "Aprender 5 canciones de Disney para cantar en las colas"], ["l-map", "Draw your own Disneyland map from memory", "Dibujar tu propio mapa de Disneyland de memoria"],
  ["l-walt", "Learn 5 facts about Walt Disney and Mickey Mouse", "Aprender 5 datos sobre Walt Disney y Mickey Mouse"], ["l-height", "Measure your height and learn what height limits mean", "Medirte y aprender qué significan los límites de altura"], ["l-lost", "Learn what to do if you get lost: stay put, ask someone in uniform, know the phone number", "Aprender qué hacer si te pierdes: quedarte quieto, pedir ayuda a alguien con uniforme, saber el teléfono"],
  ["l-bag", "Pack your own small Disneyland bag", "Preparar tu propia mochila pequeña de Disneyland"], ["l-money", "Practise paying with Hong Kong dollars (play Market Rush)", "Practicar a pagar con dólares de Hong Kong (jugar a Market Rush)"]]);
document.getElementById("walkstart").onclick = async () => { const h = document.getElementById("walkhost"); h.innerHTML = `<p>${T("Loading the park…", "Cargando el parque…")}</p>`; try { const m = await import("./walk.js?v=3"); await m.mountWalk(h, { lang: es ? "es" : "en", onFinish: r => award("disney-walk", r.questions >= 9 ? 3 : r.questions >= 5 ? 2 : 1) }); } catch (e) { console.error(e); h.innerHTML = `<p>${T("The 3D walk could not start on this device. Try the map missions below.", "El paseo en 3D no pudo empezar en este dispositivo. Prueba las misiones del mapa de abajo.")}</p>`; } };

/* ---------- map game ---------- */
{
  const map = document.getElementById("dmap"), info = document.getElementById("gminfo"), prompt = document.getElementById("gmprompt"), sc = document.getElementById("gmscore");
  const cx = l => l.p[0] + l.p[2] / 2, cy = l => l.p[1] + l.p[3] / 2;
  const paths = `<svg class="dpaths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${LANDS.map(l => `<path d="M50 96 Q 50 ${(cy(l) + 96) / 2} ${cx(l)} ${cy(l)}" />`).join("")}</svg>`;
  const pins = LANDS.map(l => (RIDES[l.id] || []).map((r, k) => `<button type="button" class="dpin" data-land="${l.id}" data-k="${k}" style="left:${l.p[0] + l.p[2] * r[3] / 100}%;top:${l.p[1] + l.p[3] * r[4] / 100}%" aria-label="${esc(r[0])}"><span>${esc(r[0])}</span></button>`).join("")).join("");
  map.innerHTML = paths + LANDS.map(l => `<button type="button" class="dland" data-id="${l.id}" style="left:${l.p[0]}%;top:${l.p[1]}%;width:${l.p[2]}%;height:${l.p[3]}%;background:${l.c}">${esc(T(l.n[0], l.n[1]))}</button>`).join("") + pins + `<div class="dgate">${T("Gate and station", "Puerta y estación")}</div>`;
  const show = (l, lead) => { info.innerHTML = `${lead ? `<p><strong>${lead}</strong></p>` : ""}<h3>${esc(T(l.n[0], l.n[1]))}</h3><ul>${(es ? l.things_es : l.things).map(t => `<li>${esc(t)}</li>`).join("")}</ul>`; };
  let run = null; const seen = new Set();
  map.addEventListener("click", e => { const pin = e.target.closest(".dpin"); const b = pin || e.target.closest(".dland"); if (!b) return; const l = LANDS.find(x => x.id === (pin ? pin.dataset.land : b.dataset.id));
    if (pin && !run) { const r = RIDES[l.id][+pin.dataset.k]; info.innerHTML = `<h3>${esc(r[0])}</h3><p>${esc(T(r[1], r[2]))}</p><p class="muted">${T("In", "En")} ${esc(T(l.n[0], l.n[1]))}</p>`; mark("found", "dis-ride-" + l.id + "-" + pin.dataset.k, 1); return; }
    if (!run) { show(l); if (!seen.has(l.id)) { seen.add(l.id); mark("found", "dis-land-" + l.id, 1); } return; }
    if (l.id === run.cur.id) { run.right++; b.classList.add("is-right"); show(l, T("Yes! You found it.", "¡Sí! Lo has encontrado.")); next(); }
    else { run.miss++; show(l, T(`Not here: this is ${l.n[0]}. Look around, then try again!`, `Aquí no: esto es ${l.n[1]}. ¡Mira y vuelve a probar!`)); }
  });
  function next() {
    run.i++;
    if (run.i >= run.order.length) { const stars = run.miss === 0 ? 3 : run.miss <= 3 ? 2 : 1; award("disney-map", stars); prompt.hidden = false; prompt.innerHTML = `<strong>${T("Mission complete!", "¡Misión cumplida!")}</strong> ${T(`You found every place. Stars: ${stars} of 3.`, `Has encontrado todos los sitios. Estrellas: ${stars} de 3.`)}`; document.getElementById("gmstart").textContent = T("Play again", "Jugar otra vez"); run = null; sc.textContent = ""; return; }
    run.cur = run.order[run.i]; setTimeout(() => map.querySelectorAll(".dland").forEach(x => x.classList.remove("is-right")), 1500); prompt.hidden = false; prompt.innerHTML = `<strong>${T("Mission", "Misión")} ${run.i + 1}/${run.order.length}:</strong> ${esc(T(run.cur.q[0], run.cur.q[1]))}`; sc.textContent = T(`Found: ${run.right}`, `Encontrados: ${run.right}`);
  }
  document.getElementById("gmstart").onclick = () => { const order = LANDS.slice().sort(() => Math.random() - .5); run = { order, i: -1, right: 0, miss: 0, cur: null }; info.innerHTML = ""; next(); };
}
