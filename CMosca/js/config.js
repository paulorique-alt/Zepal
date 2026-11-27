/**
 * ============================================================================
 * ZENPALOMA — CONFIGURACIÓN CENTRALIZADA DE ENLACES
 * ============================================================================
 *
 * Instrucciones para configurar las direcciones web:
 * 1. Sustituye el valor 'PENDIENTE_DE_CONFIGURAR' por la URL completa
 *    (ejemplo: 'https://audio.zenpaloma.com') cuando el servicio esté activo.
 * 2. No modifiques los nombres de las constantes.
 * 3. Mientras una variable mantenga el valor 'PENDIENTE_DE_CONFIGURAR',
 *    el botón evitará navegar a una página rota y mostrará un aviso discreto.
 *
 * Nota: URL_KANBOARD_PUBLICO (barra superior -> Chat) y URL_KANBOARD_PRIVADO
 * (zona privada -> KANBOARD) son independientes a propósito para admitir
 * accesos distintos.
 */

window.ZENPALOMA_CONFIG = Object.freeze({
  // Enlace público de Audio (Barra de navegación superior -> Audio)
  URL_AUDIO: 'PENDIENTE_DE_CONFIGURAR',

  // Enlace público de Vídeo (Barra de navegación superior -> Vídeo)
  URL_VIDEO: 'PENDIENTE_DE_CONFIGURAR',

  // Enlace público de la barra superior (Barra de navegación superior -> Chat)
  URL_KANBOARD_PUBLICO: 'PENDIENTE_DE_CONFIGURAR',

  // Enlace privado de Portainer (Visible tras acceder en "Acceso privado")
  URL_PORTAINER_PRIVADO: 'PENDIENTE_DE_CONFIGURAR',

  // Enlace privado de Kanboard (Visible tras acceder en "Acceso privado")
  URL_KANBOARD_PRIVADO: 'PENDIENTE_DE_CONFIGURAR'
});
