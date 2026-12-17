/* Persistencia local: no se envían datos a ningún servidor. */
const KEY = 'aventura-v1';
const fresh = () => ({ name: '', category: 'random', budget: 30, active: null, history: [], points: 0, days: [] });
// Recuperamos los datos guardados o usamos los valores iniciales si no existen.
function load() { try {
    return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') };
}
catch {
    return fresh();
} }
let state = load();
// Convertimos el estado en JSON y avisamos si el navegador no permite guardarlo.
function save() { try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
}
catch {
    document.getElementById('notice').textContent = 'No se ha podido guardar el progreso en este navegador.';
    return false;
} }
// Construimos una fecha local para agrupar la actividad por días.
function dayKey(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
// Contamos los días consecutivos con misiones completadas.
function streak() { let d = new Date(), n = 0; if (!state.days.includes(dayKey(d)))
    d.setDate(d.getDate() - 1); while (state.days.includes(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
} return n; }
/* IndexedDB guarda las imágenes como archivos, fuera de LocalStorage. */
// Abrimos la base de datos local y creamos el almacén de imágenes si es necesario.
function photoDB() { return new Promise((resolve, reject) => { const r = indexedDB.open('aventura-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); }); }
// Guardamos el archivo de imagen usando el identificador de la misión.
async function putPhoto(key, file) { const db = await photoDB(); return new Promise((resolve, reject) => { const tx = db.transaction('photos', 'readwrite'); tx.objectStore('photos').put(file, key); tx.oncomplete = () => { db.close(); resolve(); }; tx.onerror = () => { db.close(); reject(tx.error); }; }); }
// Recuperamos la imagen asociada a un identificador.
async function getPhoto(key) { const db = await photoDB(); return new Promise((resolve, reject) => { const r = db.transaction('photos').objectStore('photos').get(key); r.onsuccess = () => { db.close(); resolve(r.result); }; r.onerror = () => { db.close(); reject(r.error); }; }); }
