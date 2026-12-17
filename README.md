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

## Publicación
Crear repositorio GitHub, subir el contenido de esta carpeta (index.html en la raíz), Settings > Pages > Deploy from a branch > main / root. Comprobar el enlace público en una ventana privada.

## Pruebas pendientes de realizar en el dispositivo final
Seleccionar cada categoría y tiempo; comprobar que las duraciones no superan el presupuesto; aceptar y completar una misión; verificar que no suma puntos dos veces; recargar; añadir una imagen; finalizar y consultar historial; probar teclado, móvil y compartir. Documentar resultados reales.
