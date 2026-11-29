import { T, esc, openReset, openTransfer, playerName, progress, levelInfo, unlockedBadges, BADGES, stars } from "../site/kit.js?v=14";

const p = progress(), L = levelInfo(p.xp);
const done = Object.entries(p.done);
const games = done.filter(([k]) => !k.startsWith("quiz-") && !k.startsWith("photo-"));
const quizzes = done.filter(([k]) => k.startsWith("quiz-"));
const acc = p.stats.attempts ? Math.round(p.stats.correct / p.stats.attempts * 100) : null;
document.title = T("About this project", "Sobre este proyecto") + " – Spain 2027";
document.getElementById("aboutRoot").innerHTML = `
<h1>${T("About this project", "Sobre este proyecto")}</h1>
<p class="lede">${T("Spain 2027 is a family trip planner for the grown-ups and a playground for Leo. It is also a small experiment: can technology help children and adults learn about a trip while having fun?", "España 2027 es un planificador de viaje en familia para los mayores y un parque de juegos para Leo. También es un pequeño experimento: ¿puede la tecnología ayudar a niños y mayores a aprender sobre un viaje mientras se divierten?")}</p>
<section class="block"><h2>${T("The story that pulls you along", "La historia que te lleva")}</h2>
<p>${T("Leo is the captain of a quest from Dunedin to Vitoria. XP unlocks a map with five stops, each with its own flag and its own chapter. Every game, quiz and card moves the story on.", "Leo es el capitán de una misión de Dunedin a Vitoria. Los XP abren un mapa con cinco paradas, cada una con su bandera y su capítulo. Cada juego, cuestionario y tarjeta hace avanzar la historia.")}</p></section>
<section class="block"><h2>${T("How the learning is designed", "Cómo está pensado el aprendizaje")}</h2>
<ul class="about-list">
<li><strong>${T("Points, levels and badges", "Puntos, niveles e insignias")}</strong>: ${T("clear, small rewards for effort and for getting better.", "premios pequeños y claros por el esfuerzo y por mejorar.")}</li>
<li><strong>${T("Answer to collect", "Responde para coleccionar")}</strong>: ${T("a fact card is earned by answering a question. A wrong answer starts a one-minute timer and then a different question appears, so every try is a fresh test of what was learned.", "una tarjeta se gana respondiendo una pregunta. Si fallas, empieza un contador de un minuto y después sale otra pregunta, así cada intento comprueba lo aprendido de verdad.")}</li>
<li><strong>${T("Playing again is welcome", "Volver a jugar es bienvenido")}</strong>: ${T("games reward more stars when you improve, and replays give a little XP, which encourages revisiting facts.", "los juegos dan más estrellas al mejorar y repetir da un poco de XP, lo que invita a repasar.")}</li>
<li><strong>${T("Streaks", "Rachas")}</strong>: ${T("coming back on consecutive days earns bonus XP.", "volver días seguidos da XP extra.")}</li>
<li><strong>${T("Real things", "Cosas reales")}</strong>: ${T("real photos, real flags and the real flights, so Leo can recognise them when we arrive.", "fotos reales, banderas reales y los vuelos reales, para que Leo los reconozca al llegar.")}</li>
<li><strong>${T("Calm and safe", "Tranquilo y seguro")}</strong>: ${T("nothing flashes, games can be paused, and everything can be read aloud in English or Spanish.", "nada parpadea, los juegos se pueden pausar y todo se puede leer en voz alta en inglés o español.")}</li></ul>
<p class="muted">${T("This is a family experiment, not a scientific study. We make no claims about results. Everything you see below is stored only on this device.", "Es un experimento familiar, no un estudio científico. No afirmamos ningún resultado. Todo lo que ves abajo se guarda solo en este dispositivo.")}</p></section>
<section class="block"><h2>${T("Learning journal: ", "Diario de aprendizaje: ") + esc(playerName())}</h2>
<div class="plan-list">
<article class="card plan-card"><h3>${T("Explorer", "Explorador")}</h3><p><strong>${esc(L.name)}</strong>, ${p.xp} XP</p><p class="muted">${T("Streak", "Racha")}: ${p.streak.count || 0}</p></article>
<article class="card plan-card"><h3>${T("Questions answered", "Preguntas respondidas")}</h3><p><strong>${p.stats.attempts}</strong> ${T("attempts", "intentos")}${acc === null ? "" : `, ${acc}% ${T("right the first time they were asked", "bien")}`}</p><p class="muted">${T("From the fact-card questions.", "De las preguntas de las tarjetas.")}</p></article>
<article class="card plan-card"><h3>${T("Cards and photos", "Tarjetas y fotos")}</h3><p>${Object.keys(p.facts).length} ${T("fact cards collected", "tarjetas coleccionadas")}</p><p>${Object.keys(p.found).length} ${T("photos discovered", "fotos descubiertas")}</p></article>
<article class="card plan-card"><h3>${T("Badges", "Insignias")}</h3><p><strong>${unlockedBadges(p).length}</strong> / ${BADGES.length}</p></article></div>
<h3>${T("Games", "Juegos")}</h3>${games.length ? `<ul class="maplist">${games.map(([k, v]) => `<li>${esc(k)} ${stars(v)}</li>`).join("")}</ul>` : `<p class="muted">${T("No games played yet.", "Aún no se ha jugado ningún juego.")}</p>`}
<h3>${T("Quizzes", "Cuestionarios")}</h3>${quizzes.length ? `<ul class="maplist">${quizzes.map(([k, v]) => `<li>${esc(k.replace("quiz-", ""))} ${stars(v)}</li>`).join("")}</ul>` : `<p class="muted">${T("No quizzes yet.", "Aún no hay cuestionarios.")}</p>`}</section>
<section class="block"><h2>${T("What is coming next", "Qué viene después")}</h2><ul>
<li>${T("Choosing the Hong Kong hotels (a few days). The others will move to a section for future trips.", "Elegir los hoteles de Hong Kong (en unos días). Los demás pasarán a una sección para futuros viajes.")}</li>
<li>${T("Travel insurance details and the Auckland airport hotel.", "Detalles del seguro de viaje y del hotel del aeropuerto de Auckland.")}</li>
<li>${T("More quizzes and games as we learn more about Hong Kong, Madrid and Vitoria.", "Más cuestionarios y juegos a medida que aprendamos más de Hong Kong, Madrid y Vitoria.")}</li>
<li>${T("Updated plans: train tickets, activities and where everyone stays.", "Planes actualizados: billetes de tren, actividades y dónde se queda cada uno.")}</li></ul>
<p><a href="../credits/">${T("Photo and flag credits", "Créditos de fotos y banderas")}</a></p></section>`;
document.getElementById("aboutRoot").insertAdjacentHTML("beforeend", `<section class="block"><h2>${T("Start again", "Empezar de nuevo")}</h2><p>${T("Clear the games, XP, badges and cards for the current player.", "Borra los juegos, el XP, las insignias y las tarjetas del jugador actual.")}</p><p><button class="btn btn--ghost" type="button" id="resetBtn">${T("Reset progress", "Reiniciar progreso")}</button></p></section>`);
document.getElementById("aboutRoot").insertAdjacentHTML("beforeend", `<section class="block"><h2>💾 ${T("Move progress to another device", "Pasar el progreso a otro dispositivo")}</h2><p>${T("Playing on a tablet and then on the computer? Download your progress as a file, send it to yourself, and load it on the other device.", "¿Juegas en la tablet y luego en el ordenador? Descarga tu progreso como archivo, envíatelo y cárgalo en el otro dispositivo.")}</p><p><button class="btn" type="button" id="xferBtn">${T("Download or load progress", "Descargar o cargar progreso")}</button></p></section>`);
document.getElementById("xferBtn").addEventListener("click", openTransfer);
document.getElementById("resetBtn").addEventListener("click", openReset);
