// Aviso de estación en la guía de Morimoto y Cynthia. Usa el mes del navegador:
// ene/may/sep primavera, feb/jun/oct verano, mar/jul/nov otoño, abr/ago/dic invierno (según PikaMMO).
const NAMES = ['primavera', 'verano', 'otoño', 'invierno'];
export function startSeasonNotice() {
  const el = document.getElementById('season-notice');
  if (!el) return;
  const month = new Date().getMonth();
  const idx = month % 4;
  const season = NAMES[idx];
  const open = idx <= 1;
  const wait = idx === 2 ? 2 : 1; // otoño → primavera en 2 meses; invierno → en 1
  el.className = `callout !m-0 ${open ? '' : '!border-gold'}`;
  el.innerHTML = open
    ? `<span aria-hidden="true">✅</span> Ahora es <strong>${season}</strong> en el juego: Cynthia está disponible en su casa.`
    : `<span aria-hidden="true">⏳</span> Ahora es <strong>${season}</strong> en el juego: Cynthia no está. Vuelve en primavera, dentro de <strong>${wait === 1 ? "1 mes" : "unos 2 meses"}</strong>.`;
  el.insertAdjacentHTML('beforeend', ' <span class="text-sm text-muted">Calculado con el mes de tu dispositivo; eventos que aceleran las estaciones no se tienen en cuenta.</span>');
}
