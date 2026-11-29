import { pk, T, esc, mark, ROOT } from "../site/kit.js?v=15";
import { speakerButton } from "../engine/accessibility.js?v=2";
let CN = 0;
const sec = (h, items) => `<section class="block"><h2>${h}</h2><div class="plan-list">${items.map(([t, b]) => `<article class="card plan-card" id="cust-${CN++}"><h3>${t}</h3><p>${b}</p></article>`).join("")}</div></section>`;
const S = [
 [T("Hong Kong customs: what a visitor often does not know", "Costumbres de Hong Kong: lo que un visitante suele no saber"), null],
];
const GREET = [
 [T("Saying hello", "Saludar"), T("A smile, a small nod or a gentle handshake is normal. Kissing on the cheeks, which is normal in Spain, is not usual in Hong Kong. People often say \"Nei hou\" (hello in Cantonese). English is widely understood.", "Una sonrisa, un pequeño gesto con la cabeza o un apretón de manos suave es lo normal. Los besos en las mejillas, normales en España, no son habituales en Hong Kong. Se dice «Nei hou» (hola en cantonés). El inglés se entiende mucho.")],
 [T("Names", "Nombres"), T("In Chinese names the family name comes first: in \"Chan Tai Man\", Chan is the family. Use Mr or Ms and the family name until invited to do otherwise.", "En los nombres chinos primero va el apellido: en «Chan Tai Man», Chan es la familia. Usa Sr. o Sra. y el apellido hasta que te inviten a otra cosa.")],
 [T("Thank you", "Gracias"), T("\"M-goi\" is thank you for a service (a waiter, a door held open) and \"do-jeh\" is thank you for a gift. When someone pours you tea, tap two fingers on the table to say thanks.", "«M-goi» es gracias por un servicio (un camarero, una puerta abierta) y «do-jeh» es gracias por un regalo. Cuando alguien te sirve té, da dos golpecitos con los dedos en la mesa para dar las gracias.")],
 [T("Pointing and touching", "Señalar y tocar"), T("Pointing at people with one finger is rude: use an open hand. Keep voices calm in lifts and trains.", "Señalar a la gente con un dedo es de mala educación: usa la mano abierta. Habla en voz baja en ascensores y trenes.")],
];
const TABOO = [
 [T("Chopsticks", "Palillos"), T("Never stick chopsticks upright in rice: it looks like incense at a funeral. Do not point with them or pass food from chopstick to chopstick. Rest them on the holder or across the bowl.", "Nunca claves los palillos de pie en el arroz: parece el incienso de un funeral. No señales con ellos ni pases comida de palillos a palillos. Déjalos en el soporte o sobre el cuenco.")],
 [T("Gifts and numbers", "Regalos y números"), T("Do not give a clock as a gift: its name sounds like \"attending a funeral\". The number 4 sounds like \"death\" so people avoid it; 8 sounds like \"getting rich\" so it is lucky. Avoid wrapping gifts only in white or black.", "No regales un reloj: su nombre suena como «asistir a un funeral». El número 4 suena como «muerte» y se evita; el 8 suena como «hacerse rico» y da suerte. Evita envolver los regalos solo en blanco o negro.")],
 [T("Rules with fines", "Normas con multa"), T("Eating and drinking on the MTR train is not allowed and can be fined. Littering and smoking in the wrong places can also be fined. E-cigarettes are banned: check before bringing any.", "Comer y beber en el tren MTR no está permitido y se puede multar. Tirar basura y fumar donde no se debe también se multa. Los cigarrillos electrónicos están prohibidos: comprueba antes de llevar alguno.")],
];
const ENTER = [
 [T("Restaurants", "Restaurantes"), T("Busy places often seat you at a shared table with strangers: that is normal. A pot of tea usually arrives first, and a small charge for tea or table is common. Order from the paper slip, the menu or a QR code.", "En los sitios llenos suelen sentarte en una mesa compartida con desconocidos: es normal. Suele llegar primero una tetera y es habitual un pequeño cargo por el té o la mesa. Pide en el papelito, la carta o con un código QR.")],
 [T("Asking for the bill", "Pedir la cuenta"), T("Catch the waiter's eye and say \"m-goi, mai dan\" (the bill, please), or make a small writing gesture in the air. Many casual places make you pay at the cashier on the way out.", "Llama la atención del camarero y di «m-goi, mai dan» (la cuenta, por favor), o haz el gesto de escribir en el aire. En muchos sitios informales se paga en la caja al salir.")],
 [T("Shoes and queues", "Zapatos y colas"), T("In a home you may be asked to take shoes off; in shops and restaurants you do not. Queue in an orderly way. On MTR escalators stand on the right and let people walk past on the left. Priority seats are for people who need them.", "En una casa quizá te pidan quitarte los zapatos; en tiendas y restaurantes no. Haz las colas con orden. En las escaleras mecánicas del MTR ponte a la derecha y deja pasar por la izquierda. Los asientos preferentes son para quien los necesita.")],
 [T("Traffic", "Tráfico"), T("Cars drive on the left, like New Zealand but unlike Spain. Look both ways and wait for the green man.", "Los coches circulan por la izquierda, como en Nueva Zelanda pero al revés que en España. Mira a ambos lados y espera al muñeco verde.")],
];
const PAY = [
 [T("How to pay", "Cómo pagar"), T("The Octopus card pays for the MTR, buses, trams, ferries and many shops. Cards and phones work in big shops, but small restaurants and market stalls are often cash only (Hong Kong dollars).", "La tarjeta Octopus sirve para el MTR, autobuses, tranvías, ferris y muchas tiendas. Las tarjetas y el móvil funcionan en tiendas grandes, pero en restaurantes pequeños y puestos de mercado suele ser solo efectivo (dólares de Hong Kong).")],
 [T("Tips", "Propinas"), T("Tips are not expected. Many restaurants add a 10% service charge to the bill, and that is the tip. Leaving small coins is a kind extra, never a must. In taxis people round up the fare. In New Zealand tips are not expected either; in Spain a few coins are common.", "No se espera propina. Muchos restaurantes añaden un 10 % de servicio a la cuenta y esa es la propina. Dejar unas monedas es un detalle, nunca una obligación. En los taxis se redondea. En Nueva Zelanda tampoco se espera propina; en España son habituales unas monedas.")],
 [T("Bargaining", "Regatear"), T("Prices are fixed in shops and restaurants. At street markets, such as ladies' market stalls, a little friendly bargaining can be fine, but do it with a smile.", "Los precios son fijos en tiendas y restaurantes. En mercados callejeros puede valer un poco de regateo amable, pero con una sonrisa.")],
];
const GAME = [
 [T("Polite to nod and shake hands, or rude?", "¿Es educado saludar con un gesto y un apretón de manos?"), true, T("Yes: a nod, a smile or a gentle handshake is polite.", "Sí: un gesto, una sonrisa o un apretón de manos suave es educado.")],
 [T("Stand your chopsticks straight up in the rice.", "Clavar los palillos de pie en el arroz."), false, T("No! It looks like incense at a funeral. Rest them on the holder.", "¡No! Parece el incienso de un funeral. Déjalos en el soporte.")],
 [T("Kiss strangers on both cheeks to say hello.", "Besar en las dos mejillas a desconocidos para saludar."), false, T("Not usual in Hong Kong. A nod or handshake is better.", "No es habitual en Hong Kong. Es mejor un gesto o un apretón de manos.")],
 [T("Point at a person with your finger.", "Señalar a una persona con el dedo."), false, T("Rude. Use an open hand instead.", "Mala educación. Usa la mano abierta.")],
 [T("Eat a sandwich on the MTR train.", "Comer un bocadillo en el tren MTR."), false, T("Not allowed, and you can be fined.", "No está permitido y te pueden multar.")],
 [T("Stand on the right of the escalator so others can pass on the left.", "Ponerse a la derecha en la escalera mecánica para que otros pasen por la izquierda."), true, T("Yes, that is what people do on the MTR.", "Sí, eso hacen en el MTR.")],
 [T("Tap two fingers on the table when someone pours you tea.", "Dar dos golpecitos en la mesa cuando te sirven té."), true, T("Yes! It means thank you.", "¡Sí! Significa gracias.")],
 [T("Give a clock as a present.", "Regalar un reloj."), false, T("No. The word for clock sounds like \"attending a funeral\".", "No. La palabra «reloj» suena como «asistir a un funeral».")],
 [T("Leave a huge tip even though the bill has a 10% service charge.", "Dejar una propina enorme aunque la cuenta ya lleve un 10 % de servicio."), false, T("Not needed. The service charge is the tip.", "No hace falta. El servicio ya es la propina.")],
 [T("Wait in an orderly queue.", "Esperar en una cola con orden."), true, T("Yes, people queue patiently in Hong Kong.", "Sí, la gente hace cola con paciencia en Hong Kong.")],
];
const root = document.getElementById("root");
root.innerHTML = sec(T("Greetings and manners", "Saludos y modales"), GREET) + sec(T("What is taboo", "Lo que es tabú"), TABOO) + sec(T("Going into places and eating", "Entrar en sitios y comer"), ENTER) + sec(T("Paying and tipping", "Pagar y propinas"), PAY) + `<section class="block" id="manners"></section><section class="block" id="dd"></section>`;
let i = 0, ok = 0;
const dd = document.getElementById("dd");
function draw() {
  if (i >= GAME.length) { dd.innerHTML = `<h2>${T("Polite or not?", "¿Educado o no?")}</h2><div class="card plan-card"><p class="lede"><strong>${T(`You got ${ok} out of ${GAME.length}!`, `¡Has acertado ${ok} de ${GAME.length}!`)}</strong></p><p><button class="btn" id="again" type="button">${T("Play again", "Jugar otra vez")}</button></p></div>`; dd.querySelector("#again").onclick = () => { i = 0; ok = 0; draw(); }; return; }
  const [q, yes, why] = GAME[i];
  dd.innerHTML = `<h2>${T("Polite or not? Game", "¿Educado o no? Juego")} ${i + 1} / ${GAME.length}</h2><div class="card plan-card"><p class="lede">${esc(q)} <span id="dsp"></span></p>
    <p class="cluster"><button class="opt" id="dy" type="button">${T("Polite / allowed", "Educado / permitido")}</button><button class="opt" id="dn" type="button">${T("Not polite / not allowed", "Mal educado / no permitido")}</button></p><p class="quiz__fb" id="dfb" hidden></p><p><button class="btn" id="dnx" type="button" hidden>${T("Next", "Siguiente")}</button></p></div>`;
  dd.querySelector("#dsp").append(speakerButton(() => q));
  const answer = (said, btn) => {
    dd.querySelectorAll(".opt").forEach(b => b.disabled = true); const right = said === yes; if (right) { ok++; mark("facts", "customs-" + i, 1); }
    btn.classList.add(right ? "is-right" : "is-wrong"); if (!right) dd.querySelector(yes ? "#dy" : "#dn").classList.add("is-right");
    const fb = dd.querySelector("#dfb"); fb.hidden = false; fb.textContent = why; dd.querySelector("#dnx").hidden = false; dd.querySelector("#dnx").focus(); dd.querySelector("#dnx").onclick = () => { i++; draw(); };
  };
  dd.querySelector("#dy").onclick = e => answer(true, e.currentTarget); dd.querySelector("#dn").onclick = e => answer(false, e.currentTarget);
}
draw();

try { const sn = JSON.parse(localStorage.getItem(pk("spain27-seen")) || "{}"); sn["customs"] = 1; localStorage.setItem(pk("spain27-seen"), JSON.stringify(sn)); } catch {}

root.insertAdjacentHTML("beforeend", `<section class="block" data-sim="moonphases"></section><section class="block" data-sim="daynight"></section>`);
import("../site/sims.js?v=11").then(m => m.mountSims(root));

import("../site/mannersgame.js?v=1").then(m => m.renderManners(document.getElementById("manners")));

{ const h = decodeURIComponent(location.hash.slice(1)); if (/^cust-/.test(h)) setTimeout(() => { const el = document.getElementById(h); if (el) { el.classList.add("is-target"); el.scrollIntoView({ block: "center" }); } }, 600); }
