// Catálogo de documentos. Para añadir uno: copia el PDF en documentos/ y añade aquí su ficha.
//   id       corto, sin espacios ni comas (aparece en los enlaces; no lo cambies una vez compartido)
//   modelo   número de modelo del impreso; se omite en los esquemas
//   acompana (opcional) id de otro documento que suele presentarse junto a este
const CONFIG = {
  // Déjalo vacío: se usa la dirección donde esté publicada la app.
  // Rellénalo (p. ej. "https://usuario.github.io/TemplateHub/") para compartir desde una copia local.
  urlPublica: "",
  // Cuenta de Outlook en el ordenador: "trabajo" (Microsoft 365) o "personal" (outlook.com, hotmail).
  // En el móvil se abre la aplicación Outlook, sea cual sea la cuenta.
  outlook: "trabajo",
};

const DOCUMENTOS = [
  {
    id: "quema-aut",
    grupo: "Quemas",
    titulo: "Solicitud de autorización de quema",
    detalle: "En monte o en terrenos rústicos a menos de 400 m del mismo.",
    modelo: "2900",
    paginas: 3,
    archivo: "Autorizacion_Quema.pdf",
  },
  {
    id: "quema-com",
    grupo: "Quemas",
    titulo: "Comunicación de quema de restos vegetales",
    detalle: "Fuera de la época de peligro alto de incendios, en monte o a menos de 400 m.",
    modelo: "2905",
    paginas: 4,
    archivo: "Comunicacion_Quema.pdf",
  },
  {
    id: "uso-ord",
    grupo: "Cambio de uso forestal",
    titulo: "Solicitud de cambio de uso forestal",
    detalle: "Procedimiento ordinario.",
    modelo: "4480",
    paginas: 3,
    archivo: "Cambio_uso_ordinario.pdf",
    acompana: "uso-ord-dr",
  },
  {
    id: "uso-ord-dr",
    grupo: "Cambio de uso forestal",
    titulo: "Declaración responsable, cambio de uso ordinario",
    detalle: "Acompaña a la solicitud del modelo 4480.",
    modelo: "7605",
    paginas: 1,
    archivo: "DR_Cambio_Uso_Ordinario.pdf",
    acompana: "uso-ord",
  },
  {
    id: "uso-sim",
    grupo: "Cambio de uso forestal",
    titulo: "Solicitud de reversión al uso agrícola",
    detalle: "Procedimiento simplificado.",
    modelo: "9049",
    paginas: 2,
    archivo: "Cambio_uso_simplificado.pdf",
    acompana: "uso-sim-dr",
  },
  {
    id: "uso-sim-dr",
    grupo: "Cambio de uso forestal",
    titulo: "Declaración responsable, cambio de uso simplificado",
    detalle: "Acompaña a la solicitud del modelo 9049.",
    modelo: "9048",
    paginas: 1,
    archivo: "DR_Cambio_Uso_Simplificado.pdf",
    acompana: "uso-sim",
  },
  {
    id: "esq-uso",
    grupo: "Cambio de uso forestal",
    titulo: "Esquema: cuándo se puede autorizar el cambio de uso",
    detalle: "Decreto 9/2024, artículos 2 a 5, con las anulaciones de la sentencia de 29 de abril de 2026.",
    paginas: 2,
    archivo: "Esquema_Decreto_9-2024_arts_2-5.pdf",
  },
  {
    id: "esq-art5",
    grupo: "Cambio de uso forestal",
    titulo: "Esquema: cambio de uso para cultivo agrícola",
    detalle: "Decreto 9/2024, artículo 5: supuestos, superficies y compensación con ejemplos.",
    paginas: 2,
    archivo: "Esquema_Articulo_5_Decreto_9-2024.pdf",
  },
  {
    id: "esq-proc",
    grupo: "Cambio de uso forestal",
    titulo: "Esquema: procedimiento ordinario paso a paso",
    detalle: "Decreto 9/2024, artículos 9 a 12: documentación, plazos y quién resuelve.",
    paginas: 2,
    archivo: "Esquema_Procedimiento_ordinario_Decreto_9-2024.pdf",
  },
  {
    id: "madera",
    grupo: "Madera, leña y otros aprovechamientos",
    titulo: "Declaración responsable de aprovechamiento de menor cuantía",
    detalle: "Personas físicas: menos de 10 m³ de madera o 20 estéreos de leña.",
    modelo: "9074",
    paginas: 4,
    archivo: "DR_MaderablesMenorCuantia.pdf",
  },
  {
    id: "esq-reg",
    grupo: "Madera, leña y otros aprovechamientos",
    titulo: "Esquema: qué necesita autorización o declaración",
    detalle: "Decreto 5/2025, artículos 3 a 6: madera, leña, resina, corcho, piña y matorral.",
    paginas: 1,
    archivo: "Esquema_Regimen_aprovechamientos.pdf",
  },
  {
    id: "esq-cond",
    grupo: "Madera, leña y otros aprovechamientos",
    titulo: "Esquema: condiciones y épocas de los aprovechamientos",
    detalle: "Decreto 5/2025, disposición transitoria primera, con calendario.",
    paginas: 2,
    archivo: "Esquema_Disposicion_Transitoria_Primera.pdf",
  },
  {
    id: "lobo",
    grupo: "Daños de lobo",
    titulo: "Solicitud de pagos compensatorios por daños de lobo",
    detalle: "Para explotaciones ganaderas de Castilla y León.",
    modelo: "8532",
    paginas: 4,
    archivo: "Solicitud_Pagos_Lobo.pdf",
  },
];
