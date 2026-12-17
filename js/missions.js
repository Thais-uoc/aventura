/* Catálogo original: diez propuestas por categoría, con duración estimada. */
const categories = { explorar: ['Explorar', '⌖'], crear: ['Crear', '✳'], observar: ['Observar', '◎'], socializar: ['Socializar', '☷'], moverte: ['Moverte', '↗'] };
const raw = { explorar: [['Descubre un lugar nuevo', 'Busca una calle o rincón público por el que nunca hayas pasado.', 15], ['La ruta desconocida', 'Cambia una parte de tu recorrido habitual.', 10], ['Un rincón verde', 'Encuentra un árbol o jardín que no conocías.', 10], ['Arquitectura cercana', 'Descubre una fachada que te llame la atención.', 5], ['Una plaza diferente', 'Visita una plaza pública poco habitual.', 20], ['El pequeño comercio', 'Observa un escaparate de un comercio nuevo.', 5], ['Camino al sol', 'Busca un lugar agradable para disfrutar de la luz.', 10], ['Un banco con vistas', 'Encuentra un sitio público donde sentarte y observar.', 15], ['La calle tranquila', 'Explora una calle segura y poco transitada.', 10], ['Destino sorpresa', 'Elige una dirección segura y descubre qué hay cerca.', 20]], crear: [['Mira lo cotidiano de otra forma', 'Fotografía un objeto cotidiano desde otra perspectiva.', 10], ['Dibujo rápido', 'Dibuja un objeto cercano sin buscar la perfección.', 5], ['Tres colores', 'Crea una composición con tres colores que encuentres.', 5], ['Postal imaginaria', 'Escribe una postal sobre el lugar donde estás.', 10], ['Sombras', 'Busca y fotografía una sombra interesante.', 5], ['Historia mínima', 'Inventa una historia de tres frases sobre tu entorno.', 5], ['Texturas', 'Reúne imágenes de tres texturas diferentes.', 10], ['Encuadre nuevo', 'Encuadra una escena cotidiana como si fuera una película.', 10], ['Collage mental', 'Imagina una composición con cinco objetos cercanos.', 5], ['Diario visual', 'Crea una pequeña serie de imágenes de tu día.', 20]], observar: [['Encuentra tres detalles', 'Busca tres elementos que tengan algo en común.', 5], ['Escucha el entorno', 'Identifica tres sonidos distintos sin mirar el móvil.', 5], ['Un color protagonista', 'Encuentra cinco objetos del mismo color.', 10], ['Mira hacia arriba', 'Observa detalles elevados desde un lugar seguro.', 5], ['Formas escondidas', 'Localiza tres formas geométricas en tu entorno.', 5], ['Luz cambiante', 'Observa cómo cambia la luz en un mismo lugar.', 10], ['Pequeña naturaleza', 'Observa una planta sin tocarla ni dañarla.', 5], ['Patrones', 'Encuentra un patrón repetido en una superficie.', 5], ['Cinco sentidos', 'Identifica sensaciones agradables de tu entorno.', 10], ['Detalles de siempre', 'Descubre algo que nunca habías notado en un lugar habitual.', 10]], socializar: [['Una conversación', 'Habla con alguien de confianza sin mirar el teléfono.', 10], ['Un agradecimiento', 'Da las gracias a alguien por un gesto concreto.', 5], ['Un recuerdo', 'Pregunta a alguien cercano por un recuerdo feliz.', 10], ['Una recomendación', 'Pide a alguien de confianza una recomendación de lectura.', 5], ['Saludo amable', 'Saluda a alguien si la situación es apropiada.', 5], ['Mensaje inesperado', 'Envía un mensaje amable a una persona cercana.', 5], ['Escucha activa', 'Escucha a alguien sin interrumpir durante unos minutos.', 10], ['Plan compartido', 'Propón un paseo a una persona de confianza.', 5], ['Algo en común', 'Descubre un interés compartido con alguien cercano.', 10], ['Pausa juntos', 'Comparte una pausa sin pantallas con alguien.', 15]], moverte: [['Paseo diferente', 'Camina a tu ritmo por un recorrido seguro distinto.', 10], ['Pausa activa', 'Realiza movimientos suaves adaptados a tus capacidades.', 5], ['Camina sin prisa', 'Da un paseo corto sin buscar una meta deportiva.', 10], ['Aire libre', 'Muévete en un espacio exterior seguro y accesible.', 15], ['Ruta circular', 'Realiza un recorrido que termine donde empezaste.', 20], ['Estira suavemente', 'Haz estiramientos cómodos sin forzar.', 5], ['Un cambio de ritmo', 'Alterna ritmos cómodos durante un paseo.', 10], ['Baila una canción', 'Muévete libremente al ritmo de una canción.', 5], ['Paseo consciente', 'Presta atención a tus movimientos durante un paseo.', 10], ['Movimiento libre', 'Elige una actividad suave que te apetezca realizar.', 15]] };
// Convertimos el catálogo en una lista de objetos con identificadores únicos.
const missions = [];
for (const category in raw) {
    for (let i = 0; i < raw[category].length; i++) {
        const item = raw[category][i];
        missions.push({ id: category + '-' + i, category: category, title: item[0], description: item[1], minutes: item[2], points: 50 });
    }
}
// Elegimos hasta tres misiones sin superar el tiempo disponible.
// excluded contiene los identificadores que queremos evitar al regenerar.
function generate(category, budget, excluded = []) {
    const pool = [];
    for (const mission of missions) {
        if ((category === 'random' || mission.category === category) && !excluded.includes(mission.id)) {
            pool.push(mission);
        }
    }
    const result = [];
    let left = budget;
    // Extraemos una misión al azar y la quitamos para evitar duplicados.
    while (pool.length > 0 && result.length < 3) {
        const index = Math.floor(Math.random() * pool.length);
        const mission = pool.splice(index, 1)[0];
        if (mission.minutes <= left) {
            result.push({ ...mission, done: false });
            left -= mission.minutes;
        }
    }
    return result;
}
