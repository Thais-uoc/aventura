# Aventura cotidiana — PR Proyecto 3
Aplicación web estática en español. Abrir index.html o servir la carpeta con `python3 -m http.server 8000` y visitar http://localhost:8000. Se recomienda servidor HTTP para comprobar almacenamiento y compartir.

## Archivos
- index.html: estructura semántica.
- css/style.css: diseño adaptable.
- js/missions.js: 50 misiones y selección aleatoria filtrada por tiempo y categoría.
- js/storage.js: LocalStorage e IndexedDB.
- js/app.js: navegación, interacción, progreso y perfil.
- assets/logo.png: logotipo generado con ChatGPT para la PEC2.

No hay dependencias externas. Los datos se guardan en el navegador; no se sincronizan entre dispositivos. Las misiones se validan por declaración del usuario. La interfaz utiliza fuentes del sistema. 
