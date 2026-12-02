import type { Contacto, EtapaPipeline } from "../../types/crm";

export const ETAPAS: EtapaPipeline[] = ["Prospecto", "Contactado", "Propuesta", "Negociación", "Cerrado"];

export const ORIGENES = ["Sitio web", "Referido", "Redes sociales", "Evento", "Llamada", "Registro manual"];

/**
 * Prospectos de ejemplo (nombres inventados). Cámbialos o bórralos:
 * en la app se pueden agregar nuevos desde "Contactos".
 * valorEstimado = precio del servicio × cantidad de espacios que le interesan.
 */
export const contactosIniciales: Contacto[] = [
  { id: "K-001", nombre: "Ferretería Los Pinos", correo: "contacto@lospinos.mx", telefono: "783 555 0142", ciudad: "Tuxpan", servicio: "Banner en pantalla de inicio", seccion: "Negocios", origen: "Referido", etapa: "Negociación", valorEstimado: 6000, ultimoContacto: "2026-11-24" },
  { id: "K-002", nombre: "Hotel Brisa del Golfo", correo: "reservas@brisadelgolfo.mx", telefono: "783 555 0188", ciudad: "Tuxpan", servicio: "Micrositio corporativo", seccion: "Turismo", origen: "Sitio web", etapa: "Cerrado", valorEstimado: 2500, ultimoContacto: "2026-11-18" },
  { id: "K-003", nombre: "Inmobiliaria Barra Norte", correo: "ventas@barranorte.mx", telefono: "783 555 0173", ciudad: "Tuxpan", servicio: "Banner en pantalla de inicio", seccion: "Bienes y raíces", origen: "Evento", etapa: "Propuesta", valorEstimado: 3000, ultimoContacto: "2026-11-26" },
  { id: "K-004", nombre: "Artesanías Totonaca", correo: "hola@artesaniastotonaca.mx", telefono: "784 555 0127", ciudad: "Papantla", servicio: "Apartado en negocio", seccion: "Artesanos", origen: "Redes sociales", etapa: "Contactado", valorEstimado: 600, ultimoContacto: "2026-11-22" },
  { id: "K-005", nombre: "Torneo Copa Huasteca", correo: "organizacion@copahuasteca.mx", telefono: "782 555 0165", ciudad: "Poza Rica", servicio: "Micrositio corporativo", seccion: "Torneos", origen: "Evento", etapa: "Cerrado", valorEstimado: 2500, ultimoContacto: "2026-10-30" },
  { id: "K-006", nombre: "Restaurante El Muelle", correo: "gerencia@elmuelle.mx", telefono: "783 555 0190", ciudad: "Tuxpan", servicio: "Apartado en negocio", seccion: "Directorio", origen: "Llamada", etapa: "Propuesta", valorEstimado: 900, ultimoContacto: "2026-11-25" },
  { id: "K-007", nombre: "Constructora Costa Azul", correo: "compras@costaazul.mx", telefono: "228 555 0112", ciudad: "Tihuatlán", servicio: "Micrositio corporativo", seccion: "Negocios", origen: "Evento", etapa: "Contactado", valorEstimado: 2500, ultimoContacto: "2026-11-20" },
  { id: "K-008", nombre: "Clínica Dental Sonrisa", correo: "citas@clinicasonrisa.mx", telefono: "783 555 0134", ciudad: "Álamo Temapache", servicio: "Apartado en negocio", seccion: "Contacto", origen: "Sitio web", etapa: "Prospecto", valorEstimado: 300, ultimoContacto: "2026-11-27" },
  { id: "K-009", nombre: "Tours Isla Lobos", correo: "info@toursislalobos.mx", telefono: "783 555 0156", ciudad: "Tuxpan", servicio: "Banner en pantalla de inicio", seccion: "Turismo", origen: "Redes sociales", etapa: "Prospecto", valorEstimado: 9000, ultimoContacto: "2026-11-28" },
  { id: "K-010", nombre: "Corporativo Huasteca", correo: "marketing@huasteca.mx", telefono: "833 555 0121", ciudad: "Tampico", servicio: "Micrositio corporativo", seccion: "Entrevistas", origen: "Referido", etapa: "Prospecto", valorEstimado: 2500, ultimoContacto: "2026-11-21" },
  { id: "K-011", nombre: "Mapas y Rutas del Norte", correo: "contacto@mapasdelnorte.mx", telefono: "782 555 0148", ciudad: "Poza Rica", servicio: "Banner en pantalla de inicio", seccion: "Mapa", origen: "Sitio web", etapa: "Prospecto", valorEstimado: 3000, ultimoContacto: "2026-11-29" },
  { id: "K-012", nombre: "Operadora Portuaria del Norte", correo: "direccion@opnorte.mx", telefono: "783 555 0199", ciudad: "Tuxpan", servicio: "Micrositio corporativo", seccion: "Negocios", origen: "Evento", etapa: "Negociación", valorEstimado: 5000, ultimoContacto: "2026-11-23" },
  { id: "K-013", nombre: "Taller Mecánico Rivera", correo: "taller@rivera.mx", telefono: "784 555 0103", ciudad: "Cerro Azul", servicio: "Apartado en negocio", seccion: "Directorio", origen: "Llamada", etapa: "Cerrado", valorEstimado: 300, ultimoContacto: "2026-11-10" },
  { id: "K-014", nombre: "Boutique Marea", correo: "ventas@boutiquemarea.mx", telefono: "783 555 0177", ciudad: "Tuxpan", servicio: "Banner en pantalla de inicio", seccion: "Negocios", origen: "Referido", etapa: "Contactado", valorEstimado: 3000, ultimoContacto: "2026-11-27" },
];
