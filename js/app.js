/* Controlador de pantallas y acciones. La interfaz se reconstruye desde el estado real. */
// Referencias al contenido principal y al área de mensajes.
const main = document.querySelector('#main'), notice = document.querySelector('#notice');
let screen = 'home', trail = [], selected = null, category = state.category, budget = state.budget;
// Escapamos texto introducido por el usuario antes de insertarlo en HTML.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Creamos botones reutilizables con una acción identificada por data-action.
const btn = (label, action, secondary = false) => `<button class="${secondary ? 'secondary' : 'primary'}" data-action="${action}">${label}</button>`;
// Consultamos la aventura actual, la misión seleccionada y el número de retos terminados.
const active = () => state.active;
const current = () => active()?.items.find(m => m.id === selected);
const count = a => a.items.filter(m => m.done).length;
// Cambiamos de pantalla y conservamos el recorrido para poder volver atrás.
function go(next, remember = true) { if (remember && next !== screen)
    trail.push(screen); screen = next; notice.textContent = ''; render(); main.focus(); }
// Recuperamos la pantalla anterior o volvemos al inicio.
function back() { go(trail.pop() || 'home', false); }
// Mostramos los puntos y la racha calculados a partir de los datos guardados.
function stats() { return `<div class="stats"><div class="stat"><small>Puntos acumulados</small><strong>${state.points}</strong></div><div class="stat"><small>Racha de días</small><strong>${streak()}</strong></div></div>`; }
// Calculamos el porcentaje de misiones completadas y su duración total.
function progress(a) { return `<p><strong>${count(a)} de ${a.items.length} misiones</strong> · ${a.items.reduce((s, m) => s + m.minutes, 0)} min previstos</p><div class="progress" role="progressbar" aria-label="Misiones completadas" aria-valuemin="0" aria-valuemax="${a.items.length}" aria-valuenow="${count(a)}"><span style="width:${100 * count(a) / a.items.length}%"></span></div>`; }
// Guardamos la aventura en el historial si contiene alguna misión completada.
function archive() { if (active() && count(active()))
    state.history.unshift({ ...active(), ended: dayKey() }); state.active = null; }
// Dibujamos el contenido de cada pantalla según el estado de la aplicación.
function render() {
    const a = active(), m = current();
    document.querySelector('#back').style.visibility = screen === 'home' ? 'hidden' : 'visible';
    document.querySelectorAll('nav button').forEach(b => b.dataset.go === screen ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    let html = '';
    switch (screen) {
        // Inicio y acceso a la aventura actual
        case 'home':
            html = `<p class="eyebrow">Tu día, tu aventura</p><h1>¿Y si hoy haces algo diferente?</h1><p class="muted">${state.name ? 'Hola, ' + esc(state.name) + '. ' : ''}Pequeñas misiones para descubrir algo nuevo en tu día.</p><div class="hero"><svg viewBox="0 0 320 210" role="img" aria-label="Paisaje con un camino hacia el sol"><circle cx="240" cy="52" r="32" fill="#e9b872"/><path d="M0 145 Q80 30 170 130 Q240 65 320 120 V210 H0Z" fill="#78936c"/><path d="M0 170 Q100 110 190 170 Q260 120 320 150 V210 H0Z" fill="#263d32"/><path d="M150 210 Q240 185 170 166 Q120 152 188 130" fill="none" stroke="#f7f5ef" stroke-width="13" stroke-linecap="round"/><path d="M188 100v20m-10-10h20" stroke="#263d32" stroke-width="3"/></svg></div>${btn(a ? 'Continuar aventura →' : 'Comenzar aventura →', a ? 'list' : 'custom')}${a ? btn('Nueva aventura', 'custom', true) : ''}${btn('Mi progreso', 'history', true)}`;
            break;
        // Selección de categoría y tiempo
        case 'custom':
            html = `<p class="eyebrow">01 / Personaliza</p><h1>¿Qué te apetece hacer?</h1><p class="muted">Elige una categoría para tus misiones.</p><div class="choices">${Object.entries({ ...categories, random: ['Sorpréndeme', '✦'] }).map(([id, [label, icon]]) => `<button class="choice" aria-pressed="${category === id}" data-category="${id}"><b aria-hidden="true">${icon}</b>${label}</button>`).join('')}</div><h2>¿Cuánto tiempo tienes?</h2><div class="times" role="group" aria-label="Tiempo disponible">${[10, 30, 60].map(t => `<label><input type="radio" name="budget" value="${t}" ${budget === t ? 'checked' : ''}>${t === 60 ? '1 hora' : t + ' minutos'}</label>`).join('')}</div>${btn('Generar mi aventura ✦', 'generate')}`;
            break;
        // Tarjetas de las misiones generadas
        case 'list':
            if (!a) {
                go('custom', false);
                return;
            }
            html = `<p class="eyebrow">02 / Descubre</p><h1>Tu aventura de hoy</h1>${progress(a)}${a.items.map(x => `<article class="card"><div class="meta"><span>${categories[x.category][0]}</span><span>${x.minutes} min · ${x.points} pts</span></div><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p>${btn(x.done ? 'Ver misión completada ✓' : x.started ? 'Continuar misión →' : 'Ver misión →', 'mission:' + x.id, x.done)}</article>`).join('')}${btn('Ver resumen', 'summary')}${count(a) === 0 && !a.items.some(x => x.started) ? btn('Generar nuevas opciones', 'regenerate', true) : ''}`;
            break;
        // Instrucciones y estado de la misión
        case 'detail':
        case 'running':
            if (!m) {
                go('list', false);
                return;
            }
            html = `<p class="eyebrow">${categories[m.category][0]} · ${m.minutes} minutos</p><h1>${esc(m.title)}</h1><div class="hero center"><div class="symbol" aria-hidden="true">${categories[m.category][1]}</div></div><h2>${screen === 'running' ? 'Tu misión está en curso' : 'Instrucciones'}</h2><p>${esc(m.description)}</p><p class="muted">Hazlo a tu ritmo, en un lugar seguro y respetando a las demás personas.</p>${screen === 'running' ? '<p>Guarda el móvil y disfruta del momento. Vuelve cuando hayas terminado.</p>' + btn('Marcar como completada ✓', 'complete') : btn('Aceptar misión →', 'accept')}${btn('Volver a las misiones', 'list', true)}`;
            break;
        // Confirmación y fotografía opcional
        case 'done':
            if (!m || !m.done) {
                go('list', false);
                return;
            }
            html = `<div class="center"><div class="symbol" aria-hidden="true">✦</div><h1>¡Misión completada!</h1><p>Has conseguido salir de tu rutina y descubrir algo diferente.</p></div><div class="card"><label for="photo"><strong>Añadir una foto (opcional)</strong></label><input class="field" id="photo" type="file" accept="image/*"><div id="photo-preview"></div></div><div class="stats"><div class="stat"><small>Recompensa</small><strong>+${m.points}</strong></div><div class="stat"><small>Racha</small><strong>${streak()} días</strong></div></div>${btn('Continuar →', 'list')}${btn('Ver resumen', 'summary', true)}`;
            break;
        // Resumen calculado con las misiones reales
        case 'summary':
            if (!a) {
                go('history', false);
                return;
            }
            html = `<p class="eyebrow">03 / Recuerda</p><h1>Tu aventura de hoy</h1>${progress(a)}${a.items.map(x => `<div class="card"><strong>${x.done ? '✓' : '○'} ${esc(x.title)}</strong><br><small>${x.done ? 'Completada' : 'Pendiente'} · ${x.minutes} min</small>${x.photo ? `<div data-photo="${esc(x.photo)}"></div>` : ''}</div>`).join('')}${stats()}<div class="hero"><h2>Cada día puede convertirse en una nueva aventura.</h2></div>${btn('Volver al inicio', 'home')}${btn('Compartir resumen', 'share', true)}${btn('Finalizar aventura', 'finish', true)}`;
            break;
        // Historial de aventuras guardadas
        case 'history':
            html = `<p class="eyebrow">Tu diario</p><h1>Mi progreso</h1>${stats()}${a ? `<div class="card"><h2>Aventura actual</h2>${progress(a)}${btn('Ver aventura', 'summary')}</div>` : ''}<h2>Aventuras anteriores</h2>${state.history.length ? state.history.map(h => `<article class="card"><h3>${esc(h.date)}</h3><p>${count(h)} de ${h.items.length} misiones completadas</p>${h.items.filter(x => x.done).map(x => `<p>✓ ${esc(x.title)}${x.photo ? `<span data-photo="${esc(x.photo)}"></span>` : ''}</p>`).join('')}</article>`).join('') : '<p class="muted">Todavía no tienes aventuras finalizadas.</p>'}`;
            break;
        // Formulario de preferencias
        case 'profile':
            html = `<h1>Mi perfil</h1><p class="muted">Tus preferencias se guardan únicamente en este navegador.</p><form id="preferences"><label for="name">Nombre (opcional)</label><input id="name" class="field" maxlength="40" value="${esc(state.name)}"><button class="primary" type="submit">Guardar perfil</button></form>${stats()}${btn('Volver al inicio', 'home', true)}`;
            break;
    }
    main.innerHTML = html;
    if (screen === 'done' && m.photo)
        showPhoto(document.querySelector('#photo-preview'), m.photo);
    main.querySelectorAll('[data-photo]').forEach(el => showPhoto(el, el.dataset.photo));
}
/* Recupera una imagen local y libera su URL temporal después de cargarla. */
async function showPhoto(el, key) { try {
    const file = await getPhoto(key);
    if (!file || !el?.isConnected)
        return;
    const img = document.createElement('img');
    img.className = 'photo';
    img.alt = 'Fotografía de la misión';
    img.src = URL.createObjectURL(file);
    img.onload = () => URL.revokeObjectURL(img.src);
    el.replaceChildren(img);
}
catch {
    notice.textContent = 'No se ha podido recuperar la fotografía.';
} }
// Creamos una aventura nueva y guardamos las preferencias seleccionadas.
function newAdventure(items) { state.active = { id: Date.now().toString(36), date: dayKey(), items }; state.category = category; state.budget = budget; save(); go('list'); }
/* Delegación de eventos: los botones dinámicos comparten un controlador. */
main.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b)
        return;
    if (b.dataset.category) {
        category = b.dataset.category;
        main.querySelectorAll('[data-category]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.category === category)));
        return;
    }
    const action = b.dataset.action;
    if (!action)
        return;
    if (action.startsWith('mission:')) {
        selected = action.split(':')[1];
        go(current().done ? 'done' : current().started ? 'running' : 'detail');
        return;
    }
    switch (action) {
        // Generar una aventura nueva
        case 'generate':
            if (active() && !confirm('¿Comenzar una nueva aventura? Se guardarán las misiones completadas.'))
                return;
            archive();
            newAdventure(generate(category, budget));
            break;
        // Cambiar propuestas sin repetir las anteriores cuando sea posible
        case 'regenerate': {
            let items = generate(state.category, state.budget, active().items.map(x => x.id));
            if (!items.length)
                items = generate(state.category, state.budget);
            newAdventure(items);
            break;
        }
        // Registrar que la misión ha comenzado
        case 'accept':
            if (current() && !current().done) {
                current().started = true;
                save();
                go('running');
            }
            break;
        // Sumar puntos una sola vez y registrar el día de actividad
        case 'complete': {
            const m = current();
            if (m && m.started && !m.done) {
                m.done = true;
                state.points += m.points;
                const d = dayKey();
                if (!state.days.includes(d))
                    state.days.push(d);
                save();
                go('done');
            }
            break;
        }
        // Archivar la aventura
        case 'finish':
            if (confirm('¿Finalizar esta aventura?')) {
                archive();
                save();
                go('history');
            }
            break;
        // Compartir o copiar el resumen
        case 'share': {
            const text = `Mi aventura: ${count(active())} de ${active().items.length} misiones completadas. ${active().items.filter(x => x.done).map(x => x.title).join(', ')}`;
            try {
                if (navigator.share)
                    await navigator.share({ text });
                else if (navigator.clipboard) {
                    await navigator.clipboard.writeText(text);
                    notice.textContent = 'Resumen copiado.';
                }
                else
                    throw Error();
            }
            catch {
                notice.textContent = 'Puedes copiar este resumen: ' + text;
            }
            break;
        }
        default: go(action);
    }
});
// Leemos el tiempo elegido y validamos el formato y tamaño de las fotografías.
main.addEventListener('change', async (e) => { if (e.target.name === 'budget')
    budget = Number(e.target.value); if (e.target.id === 'photo') {
    const file = e.target.files[0], m = current(), a = active();
    if (!file || !m || !a)
        return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type) || file.size > 10 * 1024 * 1024) {
        notice.textContent = 'Selecciona una imagen JPG, PNG, WebP o GIF de hasta 10 MB.';
        return;
    }
    try {
        const key = a.id + '-' + m.id;
        await putPhoto(key, file);
        m.photo = key;
        save();
        showPhoto(document.querySelector('#photo-preview'), key);
        notice.textContent = 'Fotografía guardada.';
    }
    catch {
        notice.textContent = 'No se ha podido guardar la fotografía.';
    }
} });
// Guardamos el nombre del perfil sin recargar la página.
main.addEventListener('submit', e => { if (e.target.id === 'preferences') {
    e.preventDefault();
    state.name = document.querySelector('#name').value.trim();
    save();
    notice.textContent = 'Perfil guardado.';
} });
document.querySelector('#back').onclick = back;
document.querySelector('#home').onclick = () => go('home');
document.querySelector('#profile').onclick = () => go('profile');
document.querySelector('nav').onclick = e => { const b = e.target.closest('[data-go]'); if (b)
    go(b.dataset.go); };
render();
