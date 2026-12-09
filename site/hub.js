// "Where do you want to go?" – big picture buttons at the top of the home page.
// Each tile: [link, photo, flag or null, English, Spanish, English hint, Spanish hint]
const GROUPS = [
  [["Our trip", "Nuestro viaje"], [
    ["plan/", "hk-plane.jpg", null, "Flights and the journey", "Vuelos y el viaje", "Every plane, bus, taxi and train", "Cada avión, autobús, taxi y tren"],
    ["#madridair", "mad-t4s.jpg", "madrid", "Madrid: arrive and leave", "Madrid: llegada y salida", "Barajas airport days and times", "Días y horas en Barajas"],
    ["#hkdays", "hk-skyline.jpg", "hk", "Our days in Hong Kong", "Nuestros días en Hong Kong", "When we are there", "Cuándo estamos allí"],
    ["#tripline", "mad-alvia.jpg", null, "Who is where, day by day", "Quién está dónde, día a día", "24 May to 18 July", "Del 24 de mayo al 18 de julio"],
    ["plan/booking/", "h-novotel.jpg", null, "Still to book", "Pendiente de reservar", "Hotels, Madrid to Vitoria", "Hoteles, Madrid a Vitoria"],
    ["plan/insurance/", "dud-station.jpg", null, "Insurance and safety", "Seguro y seguridad", "Who to call if we need help", "A quién llamar si hace falta"],
  ]],
  [["Places", "Lugares"], [
    ["places/hong-kong/", "hk-harbour.jpg", "hk", "Hong Kong", "Hong Kong", "Photos, things to do, science", "Fotos, qué hacer, ciencia"],
    ["places/madrid/", "mad-palace.jpg", "madrid", "Madrid", "Madrid", "Family, the palace, the bear", "Familia, el palacio, el oso"],
    ["places/vitoria/", "vi-virgen.jpg", "vitoria", "Vitoria-Gasteiz", "Vitoria-Gasteiz", "Our summer home in Spain", "Nuestra casa de verano en España"],
    ["places/disneyland/", "hk-disney.jpg", "hk", "Disneyland", "Disneyland", "Plan the day and a map game", "Plan del día y juego del mapa"],
    ["places/dunedin/", "dud-baldwin.jpg", "nz", "Dunedin", "Dunedin", "Where we start", "Donde empezamos"],
    ["places/auckland/", "akl-sky.jpg", "nz", "Auckland", "Auckland", "First stop", "Primera parada"],
  ]],
  [["Play and learn", "Jugar y aprender"], [
    ["games/", "hk-tram.jpg", null, "Games", "Juegos", "Flight simulator and more", "Simulador de vuelo y más"],
    ["learn/", "t-history.jpg", null, "Learn", "Aprender", "Collect the fact cards", "Colecciona las tarjetas"],
    ["customs/", "hk-temple.jpg", "hk", "Culture and manners", "Cultura y modales", "Polite or rude in Hong Kong?", "¿Educado o no en Hong Kong?"],
    ["quizzes/", "sp-churros.jpg", "es", "Quizzes", "Cuestionarios", "Levels and a boss", "Niveles y un jefe"],
    ["plan/things/", "hk-peaktram.jpg", "hk", "Things to do", "Qué hacer", "Free first, rain or sun", "Primero lo gratis, con lluvia o sol"],
    ["plan/food/", "hk-eggtart.jpg", "hk", "Where to eat", "Dónde comer", "Tasty, cheap and clean", "Rico, barato y limpio"],
  ]],
];

export function renderHub(el, root = "./") {
  const es = (localStorage.getItem("dl-lang") || "en") === "es";
  el.innerHTML = `<h2>${es ? "¿Adónde quieres ir?" : "Where do you want to go?"}</h2>
  <p class="hub__lede">${es ? "Toca una foto y te llevamos." : "Tap a picture and we take you there."}</p>
  ${GROUPS.map(([[g, ges], tiles]) => `<h3 class="hub__group">${es ? ges : g}</h3><div class="hub__grid">${tiles.map(([href, img, flag, en, esn, hint, hintEs]) => `
    <a class="hub__tile" href="${href[0] === "#" ? href : root + href}" data-no-emoji>
      <img src="${root}photos/${img}" alt="" loading="lazy">
      ${flag ? `<img class="hub__flag" src="${root}flags/${flag}.png" alt="">` : ""}
      <span class="hub__txt"><strong>${es ? esn : en}</strong><small>${es ? hintEs : hint}</small></span>
    </a>`).join("")}</div>`).join("")}`;
  // Jumping to a section on this page: open it if it was hidden behind a pill.
  el.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const t = document.querySelector(a.getAttribute("href")); if (!t) return;
    e.preventDefault(); t.hidden = false; t.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  });
}
