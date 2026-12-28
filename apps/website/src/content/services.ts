import type { Service, ServiceCategory, ServiceCategorySlug, ServiceId } from "./types";

/**
 * Service catalogue. The three categories and eight services below are the
 * firm's confirmed offering; do not add services, prices or claims here
 * without confirmation from NEXUS.
 *
 * Copy is deliberately free of tax rates, deadlines and regime rules.
 * Any text that describes regulation must be reviewed by a professional
 * before publication.
 */

export const serviceCategories: ServiceCategory[] = [
  {
    slug: "contabilidad",
    name: "Contabilidad",
    summary:
      "Registros contables ordenados y al día, adaptados a su tipo de contribuyente y a la forma en que opera.",
    description: [
      "Llevar la contabilidad en orden es la base para cumplir con sus obligaciones y para saber cómo se encuentra realmente su actividad. En NEXUS adaptamos el servicio a las características de cada cliente: no es lo mismo un pequeño contribuyente que una sociedad anónima.",
      "Elija la opción que mejor describe su situación. Si no está seguro de cuál le corresponde, podemos orientarle en una primera conversación.",
    ],
    whenToChoose: "Necesita que alguien lleve sus registros de forma continua y le mantenga al día.",
    seo: {
      title: "Servicios de contabilidad en San José Pinula, Guatemala",
      description:
        "Contabilidad para pequeños contribuyentes, personas individuales y sociedades anónimas en San José Pinula, Guatemala. Registros ordenados y acompañamiento profesional.",
    },
  },
  {
    slug: "asesoria",
    name: "Asesoría",
    summary:
      "Orientación profesional para administrar sus finanzas, cumplir con sus obligaciones tributarias y decidir con información.",
    description: [
      "Hay decisiones que conviene tomar con acompañamiento: cómo organizar las finanzas de un negocio, qué implica una obligación tributaria o cómo prepararse para un cambio en su actividad.",
      "Nuestra asesoría parte de su situación concreta y se explica en un lenguaje claro, para que usted entienda las opciones y decida con tranquilidad.",
    ],
    whenToChoose: "Tiene dudas o debe tomar una decisión y quiere el criterio de un profesional.",
    seo: {
      title: "Asesoría financiera y tributaria en Guatemala",
      description:
        "Asesoría financiera y asesoría tributaria para personas y empresas en San José Pinula, Guatemala. Orientación clara para decidir y cumplir con sus obligaciones.",
    },
  },
  {
    slug: "gestiones",
    name: "Gestiones",
    summary:
      "Acompañamiento en trámites tributarios y administrativos para que los complete sin contratiempos.",
    description: [
      "Los trámites tributarios y administrativos suelen consumir tiempo y generar dudas: qué se necesita, en qué orden y ante quién. Le acompañamos para que cada gestión se prepare correctamente desde el inicio.",
      "Seleccione el trámite que necesita o cuéntenos su caso si no lo encuentra en la lista.",
    ],
    whenToChoose: "Debe realizar un trámite puntual y prefiere hacerlo con acompañamiento.",
    seo: {
      title: "Gestiones tributarias y trámites administrativos en Guatemala",
      description:
        "Inscripción de pequeños contribuyentes, actualización de NIT y otros trámites en San José Pinula, Guatemala, con acompañamiento profesional de NEXUS.",
    },
  },
];

const consultationProcessTail = {
  title: "Propuesta de servicio",
  description:
    "Con esa información le presentamos una propuesta adaptada a su caso, con el alcance del servicio claramente definido.",
};

export const services: Service[] = [
  {
    id: "contabilidad/pequenos-contribuyentes",
    category: "contabilidad",
    slug: "pequenos-contribuyentes",
    analyticsId: "contabilidad_pequenos_contribuyentes",
    name: "Contabilidad para pequeños contribuyentes",
    shortName: "Pequeños contribuyentes",
    summary:
      "Acompañamiento sencillo y constante para que su actividad como pequeño contribuyente se mantenga en orden.",
    overview: [
      "Como pequeño contribuyente usted dedica su tiempo a vender, atender clientes o prestar sus servicios. Mantener al día los registros y las obligaciones de su actividad no debería quitarle ese tiempo ni generarle preocupación.",
      "En NEXUS nos encargamos de dar seguimiento a su contabilidad y le explicamos, en palabras claras, qué debe atender y cuándo. Usted sabe en todo momento cómo va su actividad.",
    ],
    audience: [
      "Personas inscritas como pequeños contribuyentes que venden productos o prestan servicios.",
      "Negocios pequeños que quieren llevar su actividad en orden desde el principio.",
      "Quienes hasta ahora han llevado sus registros por cuenta propia y prefieren apoyo profesional.",
    ],
    problems: [
      "No tener claro qué obligaciones debe atender ni en qué momento.",
      "Facturas y comprobantes dispersos, sin un registro ordenado.",
      "Temor a cometer errores por falta de tiempo o de orientación.",
    ],
    benefits: [
      "Registros de su actividad organizados y actualizados.",
      "Recordatorio y acompañamiento en las obligaciones que le corresponden.",
      "Explicaciones claras, sin tecnicismos innecesarios.",
      "Más tiempo para dedicarlo a su negocio.",
    ],
    process: [
      {
        title: "Conversación inicial",
        description: "Conocemos su actividad, cómo factura y cómo ha llevado sus registros hasta hoy.",
      },
      {
        title: "Revisión de su situación",
        description: "Identificamos qué está al día y qué conviene ordenar antes de comenzar.",
      },
      consultationProcessTail,
      {
        title: "Acompañamiento continuo",
        description: "Damos seguimiento periódico a su contabilidad y resolvemos sus dudas conforme surgen.",
      },
    ],
    faqs: [
      {
        question: "Todavía no estoy inscrito como pequeño contribuyente. ¿Pueden ayudarme?",
        answer:
          "Sí. Contamos con un servicio de inscripción de pequeños contribuyentes y, una vez inscrito, podemos continuar con su contabilidad.",
      },
      {
        question: "¿Qué necesito tener a la mano para empezar?",
        answer:
          "En la primera conversación le indicamos qué información de su actividad necesitamos. No envíe documentos ni datos confidenciales a través del formulario del sitio.",
      },
      {
        question: "No sé si el régimen de pequeño contribuyente es el adecuado para mí. ¿Qué hago?",
        answer:
          "Es una duda frecuente. Solicite una asesoría y revisaremos su caso; la respuesta depende de las características de su actividad.",
      },
    ],
    related: [
      "gestiones/inscripcion-pequenos-contribuyentes",
      "asesoria/tributaria",
      "gestiones/actualizacion-nit",
    ],
    segments: ["pequenos_contribuyentes", "emprendedores"],
    seo: {
      title: "Contabilidad para pequeños contribuyentes en Guatemala",
      description:
        "Contabilidad para pequeños contribuyentes en San José Pinula, Guatemala: registros en orden, acompañamiento en sus obligaciones y explicaciones claras.",
    },
  },
  {
    id: "contabilidad/personas-individuales",
    category: "contabilidad",
    slug: "personas-individuales",
    analyticsId: "contabilidad_personas_individuales",
    name: "Contabilidad para personas individuales",
    shortName: "Personas individuales",
    summary:
      "Contabilidad para profesionales independientes y personas con actividad económica propia, llevada con orden y criterio.",
    overview: [
      "Si usted ejerce una profesión de forma independiente o tiene una actividad económica a su nombre, su contabilidad es personal y de negocio al mismo tiempo. Mantenerla clara le permite cumplir con sus obligaciones y conocer cuánto genera realmente su trabajo.",
      "Llevamos sus registros contables de acuerdo con las características de su actividad y le mantenemos informado sobre su situación, para que no dependa de cálculos de último momento.",
    ],
    audience: [
      "Profesionales independientes que facturan sus servicios.",
      "Personas individuales con un comercio o actividad económica propia.",
      "Quienes han crecido y necesitan una contabilidad más estructurada que antes.",
    ],
    problems: [
      "Ingresos y gastos personales mezclados con los de la actividad.",
      "Registros atrasados que se acumulan con el paso de los meses.",
      "Poca claridad sobre el resultado real de su actividad.",
    ],
    benefits: [
      "Contabilidad ordenada y actualizada de forma periódica.",
      "Visión clara de sus ingresos, gastos y resultados.",
      "Acompañamiento en el cumplimiento de sus obligaciones tributarias.",
      "Un profesional a quien consultar cuando su actividad cambia.",
    ],
    process: [
      {
        title: "Conversación inicial",
        description: "Nos cuenta a qué se dedica, cómo factura y qué apoyo ha tenido hasta ahora.",
      },
      {
        title: "Diagnóstico de sus registros",
        description: "Revisamos el estado de su contabilidad y definimos qué se debe ordenar primero.",
      },
      consultationProcessTail,
      {
        title: "Servicio recurrente",
        description: "Mantenemos sus registros al día y le informamos periódicamente sobre su situación.",
      },
    ],
    faqs: [
      {
        question: "¿Este servicio es para mí si trabajo por cuenta propia?",
        answer:
          "Sí. Está pensado para personas que ejercen una actividad económica a su nombre, como profesionales independientes y comerciantes individuales.",
      },
      {
        question: "Mi contabilidad está atrasada. ¿Pueden ponerla al día?",
        answer:
          "Cuéntenos su caso en una asesoría. Revisaremos el estado de sus registros y le indicaremos cómo podemos apoyarle.",
      },
    ],
    related: ["asesoria/tributaria", "asesoria/financiera", "gestiones/actualizacion-nit"],
    segments: ["personas_individuales", "emprendedores"],
    seo: {
      title: "Contabilidad para personas individuales y profesionales",
      description:
        "Contabilidad para personas individuales y profesionales independientes en San José Pinula, Guatemala. Registros al día y claridad sobre los resultados de su actividad.",
    },
  },
  {
    id: "contabilidad/sociedades-anonimas",
    category: "contabilidad",
    slug: "sociedades-anonimas",
    analyticsId: "contabilidad_sociedades_anonimas",
    name: "Contabilidad para sociedades anónimas",
    shortName: "Sociedades anónimas",
    summary:
      "Contabilidad estructurada para empresas, con información confiable para socios y administradores.",
    overview: [
      "Una sociedad anónima necesita una contabilidad formal, consistente y disponible cuando la administración o los socios la requieren. De ella dependen el cumplimiento de la empresa y la calidad de sus decisiones.",
      "En NEXUS llevamos la contabilidad de su empresa con procesos ordenados y comunicación constante con las personas responsables, para que la información financiera sea una herramienta de gestión y no solo un requisito.",
    ],
    audience: [
      "Sociedades anónimas en operación que buscan un servicio contable externo.",
      "Empresas recién constituidas que quieren iniciar con una contabilidad bien estructurada.",
      "Administradores que necesitan información financiera oportuna para decidir.",
    ],
    problems: [
      "Información contable que llega tarde o resulta difícil de interpretar.",
      "Procesos internos poco definidos para entregar documentación.",
      "Necesidad de respaldo profesional ante las obligaciones de la empresa.",
    ],
    benefits: [
      "Registros contables formales y consistentes.",
      "Información financiera periódica para la administración.",
      "Procesos claros de intercambio de documentación.",
      "Acompañamiento en las obligaciones tributarias de la sociedad.",
    ],
    process: [
      {
        title: "Reunión de entendimiento",
        description: "Conocemos la empresa, su operación y las necesidades de quienes la administran.",
      },
      {
        title: "Revisión del estado contable",
        description: "Evaluamos la situación de los registros y los procesos actuales de la empresa.",
      },
      consultationProcessTail,
      {
        title: "Operación mensual",
        description: "Llevamos la contabilidad de forma continua y mantenemos informada a la administración.",
      },
    ],
    faqs: [
      {
        question: "¿Pueden hacerse cargo de la contabilidad de una empresa que ya opera?",
        answer:
          "Sí. Antes de iniciar revisamos el estado de los registros para acordar con usted cómo se realizará la transición.",
      },
      {
        question: "¿Con quién nos comunicaremos durante el servicio?",
        answer:
          "En la propuesta de servicio se define cómo será la comunicación y el intercambio de información entre su empresa y la firma.",
      },
    ],
    related: ["asesoria/financiera", "asesoria/tributaria", "gestiones/otros-tramites"],
    segments: ["sociedades_anonimas"],
    seo: {
      title: "Contabilidad para sociedades anónimas en Guatemala",
      description:
        "Servicio de contabilidad para sociedades anónimas en San José Pinula, Guatemala: registros formales, información financiera periódica y acompañamiento tributario.",
    },
  },
  {
    id: "asesoria/financiera",
    category: "asesoria",
    slug: "financiera",
    analyticsId: "asesoria_financiera",
    name: "Asesoría financiera",
    shortName: "Asesoría financiera",
    summary:
      "Criterio profesional para organizar sus finanzas, entender sus números y planificar el crecimiento de su negocio.",
    overview: [
      "Crecer exige algo más que vender: implica saber cuánto cuesta operar, de dónde proviene la rentabilidad y qué capacidad tiene el negocio para asumir nuevos compromisos.",
      "Nuestra asesoría financiera le ayuda a interpretar la información de su actividad y a convertirla en decisiones. Trabajamos a partir de su realidad y de sus objetivos, sin fórmulas genéricas.",
    ],
    audience: [
      "Emprendedores que quieren ordenar las finanzas de su negocio.",
      "Empresas que evalúan una inversión, una expansión o un cambio en su operación.",
      "Personas que necesitan entender mejor los resultados de su actividad.",
    ],
    problems: [
      "Decidir sin información financiera clara.",
      "Dificultad para distinguir entre ventas, liquidez y rentabilidad.",
      "Falta de planificación ante el crecimiento o ante periodos de menor ingreso.",
    ],
    benefits: [
      "Mayor claridad sobre la situación financiera de su actividad.",
      "Decisiones respaldadas por información y no solo por intuición.",
      "Orientación adaptada a las necesidades de su negocio.",
      "Un acompañamiento que evoluciona con su empresa.",
    ],
    process: [
      {
        title: "Conversación inicial",
        description: "Escuchamos qué decisión o inquietud le trae y qué espera lograr.",
      },
      {
        title: "Análisis de su situación",
        description: "Revisamos la información financiera disponible para entender el punto de partida.",
      },
      consultationProcessTail,
      {
        title: "Recomendaciones y seguimiento",
        description: "Le presentamos alternativas explicadas con claridad y acordamos el seguimiento.",
      },
    ],
    faqs: [
      {
        question: "¿Necesito tener la contabilidad con NEXUS para recibir asesoría financiera?",
        answer:
          "No es un requisito. Durante la primera conversación revisaremos con qué información cuenta y cómo podemos trabajar con ella.",
      },
      {
        question: "¿La asesoría es puntual o continua?",
        answer:
          "Depende de su necesidad. Puede tratarse de una consulta específica o de un acompañamiento periódico; lo definimos en la propuesta de servicio.",
      },
    ],
    related: [
      "asesoria/tributaria",
      "contabilidad/sociedades-anonimas",
      "contabilidad/personas-individuales",
    ],
    segments: ["emprendedores", "sociedades_anonimas", "personas_individuales"],
    seo: {
      title: "Asesoría financiera para negocios y empresas en Guatemala",
      description:
        "Asesoría financiera en San José Pinula, Guatemala, para emprendedores y empresas: entienda sus números, planifique y decida con información clara.",
    },
  },
  {
    id: "asesoria/tributaria",
    category: "asesoria",
    slug: "tributaria",
    analyticsId: "asesoria_tributaria",
    name: "Asesoría tributaria",
    shortName: "Asesoría tributaria",
    summary:
      "Orientación para comprender sus obligaciones tributarias y cumplirlas con seguridad.",
    overview: [
      "Las obligaciones tributarias varían según la actividad, la forma de operar y la inscripción de cada contribuyente. Comprender cuáles le corresponden es el primer paso para cumplir sin sobresaltos.",
      "Le orientamos sobre su situación particular, resolvemos sus dudas y le acompañamos en la preparación de lo que necesita atender. La orientación se basa siempre en la revisión de su caso concreto.",
    ],
    audience: [
      "Personas y empresas con dudas sobre sus obligaciones tributarias.",
      "Contribuyentes que inician una actividad o cambian la forma en que operan.",
      "Negocios que prefieren prevenir antes que corregir.",
    ],
    problems: [
      "Incertidumbre sobre qué obligaciones aplican a su actividad.",
      "Información contradictoria recibida de distintas fuentes.",
      "Cambios en el negocio cuyo efecto tributario no está claro.",
    ],
    benefits: [
      "Comprensión clara de las obligaciones que le corresponden.",
      "Respuestas basadas en la revisión de su caso.",
      "Acompañamiento profesional para cumplir con orden.",
      "Tranquilidad para concentrarse en su actividad.",
    ],
    process: [
      {
        title: "Conversación inicial",
        description: "Nos explica su actividad y las dudas o situaciones que desea resolver.",
      },
      {
        title: "Revisión del caso",
        description: "Analizamos su situación tributaria con la información que nos comparta en la consulta.",
      },
      consultationProcessTail,
      {
        title: "Orientación y acompañamiento",
        description: "Le explicamos qué debe atender y le acompañamos en los pasos que acordemos.",
      },
    ],
    faqs: [
      {
        question: "¿Pueden decirme qué régimen me corresponde?",
        answer:
          "Esa respuesta requiere revisar su caso. En una asesoría analizamos las características de su actividad para orientarle de forma responsable.",
      },
      {
        question: "¿La información de este sitio sustituye una asesoría?",
        answer:
          "No. El contenido del sitio es informativo y general. Las decisiones tributarias deben tomarse con base en la revisión profesional de cada situación.",
      },
    ],
    related: [
      "asesoria/financiera",
      "contabilidad/personas-individuales",
      "gestiones/actualizacion-nit",
    ],
    segments: [
      "pequenos_contribuyentes",
      "personas_individuales",
      "emprendedores",
      "sociedades_anonimas",
    ],
    seo: {
      title: "Asesoría tributaria en San José Pinula, Guatemala",
      description:
        "Asesoría tributaria para personas y empresas en Guatemala. Comprenda sus obligaciones y cúmplalas con el acompañamiento profesional de NEXUS.",
    },
  },
  {
    id: "gestiones/inscripcion-pequenos-contribuyentes",
    category: "gestiones",
    slug: "inscripcion-pequenos-contribuyentes",
    analyticsId: "gestiones_inscripcion_pequenos_contribuyentes",
    name: "Inscripción de pequeños contribuyentes",
    shortName: "Inscripción de pequeños contribuyentes",
    summary:
      "Le acompañamos en su inscripción como pequeño contribuyente para que inicie su actividad de manera formal.",
    overview: [
      "Formalizar su actividad es un paso importante y suele venir acompañado de preguntas: qué se necesita, cómo se realiza el trámite y qué sigue después de inscribirse.",
      "Le guiamos durante la inscripción como pequeño contribuyente y le explicamos qué implica para su actividad, de modo que comience con claridad sobre lo que deberá atender en adelante.",
    ],
    audience: [
      "Personas que inician un negocio o comienzan a prestar servicios por cuenta propia.",
      "Quienes ya realizan una actividad y desean formalizarla.",
      "Emprendedores que quieren empezar con acompañamiento profesional.",
    ],
    problems: [
      "No saber por dónde empezar el trámite.",
      "Dudas sobre los requisitos y la información que se debe presentar.",
      "Incertidumbre sobre lo que debe hacerse después de la inscripción.",
    ],
    benefits: [
      "Acompañamiento durante todo el trámite.",
      "Claridad sobre lo que implica estar inscrito.",
      "Menos tiempo invertido en gestiones y correcciones.",
      "Posibilidad de continuar con el servicio de contabilidad.",
    ],
    process: [
      {
        title: "Conversación inicial",
        description: "Conocemos la actividad que desea formalizar y resolvemos sus primeras dudas.",
      },
      {
        title: "Preparación",
        description: "Le indicamos qué se necesita para la gestión y revisamos que esté completo.",
      },
      {
        title: "Gestión del trámite",
        description: "Le acompañamos en la realización de la inscripción.",
      },
      {
        title: "Siguientes pasos",
        description: "Le explicamos qué deberá atender a partir de su inscripción.",
      },
    ],
    faqs: [
      {
        question: "¿Cómo sé si puedo inscribirme como pequeño contribuyente?",
        answer:
          "Depende de las características de su actividad. Lo revisamos con usted en la conversación inicial antes de comenzar la gestión.",
      },
      {
        question: "Después de inscribirme, ¿pueden llevar mi contabilidad?",
        answer:
          "Sí. Ofrecemos contabilidad para pequeños contribuyentes para dar continuidad al acompañamiento.",
      },
    ],
    related: [
      "contabilidad/pequenos-contribuyentes",
      "gestiones/actualizacion-nit",
      "asesoria/tributaria",
    ],
    segments: ["pequenos_contribuyentes", "emprendedores"],
    seo: {
      title: "Inscripción de pequeños contribuyentes en Guatemala",
      description:
        "Acompañamiento para la inscripción de pequeños contribuyentes en San José Pinula, Guatemala. Formalice su actividad con orientación profesional de NEXUS.",
    },
  },
  {
    id: "gestiones/actualizacion-nit",
    category: "gestiones",
    slug: "actualizacion-nit",
    analyticsId: "gestiones_actualizacion_nit",
    name: "Actualización de NIT",
    shortName: "Actualización de NIT",
    summary:
      "Apoyo para mantener actualizada la información de su NIT cuando cambian sus datos o su actividad.",
    overview: [
      "Con el tiempo cambian los datos de contacto, la dirección o la actividad económica de una persona o empresa. Mantener actualizada la información asociada a su NIT evita contratiempos en gestiones posteriores.",
      "Le acompañamos en la actualización: revisamos con usted qué información debe modificarse y le apoyamos para completar la gestión correctamente.",
    ],
    audience: [
      "Personas individuales cuyos datos o actividad han cambiado.",
      "Empresas que necesitan actualizar su información registrada.",
      "Contribuyentes que deben realizar otra gestión y necesitan sus datos al día.",
    ],
    problems: [
      "Datos desactualizados que dificultan otras gestiones.",
      "Desconocimiento de qué información debe actualizarse.",
      "Falta de tiempo para dar seguimiento al trámite.",
    ],
    benefits: [
      "Información registrada acorde con su situación actual.",
      "Acompañamiento para completar la gestión sin repetir pasos.",
      "Orientación sobre otros aspectos que convenga revisar.",
    ],
    process: [
      {
        title: "Conversación inicial",
        description: "Identificamos qué cambió y qué información debe actualizarse.",
      },
      {
        title: "Preparación",
        description: "Le indicamos lo necesario para la gestión y verificamos que esté completo.",
      },
      {
        title: "Gestión de la actualización",
        description: "Le acompañamos en la realización del trámite.",
      },
      {
        title: "Confirmación",
        description: "Revisamos con usted el resultado y los siguientes pasos, si los hubiera.",
      },
    ],
    faqs: [
      {
        question: "¿Debo enviar mi NIT por el formulario del sitio?",
        answer:
          "No. Para proteger su información, no solicitamos el NIT ni documentos a través del sitio web. Los datos necesarios se coordinan directamente con la firma.",
      },
      {
        question: "¿Atienden actualizaciones de personas y de empresas?",
        answer: "Sí. Cuéntenos su caso y le indicaremos cómo podemos apoyarle.",
      },
    ],
    related: [
      "gestiones/otros-tramites",
      "gestiones/inscripcion-pequenos-contribuyentes",
      "asesoria/tributaria",
    ],
    segments: ["pequenos_contribuyentes", "personas_individuales", "sociedades_anonimas"],
    seo: {
      title: "Actualización de NIT en Guatemala con acompañamiento",
      description:
        "Apoyo profesional para la actualización de NIT de personas y empresas en San José Pinula, Guatemala. Mantenga su información al día con NEXUS.",
    },
  },
  {
    id: "gestiones/otros-tramites",
    category: "gestiones",
    slug: "otros-tramites",
    analyticsId: "gestiones_otros_tramites",
    name: "Otros trámites",
    shortName: "Otros trámites",
    summary:
      "¿Necesita realizar una gestión tributaria o administrativa distinta? Cuéntenos su caso y le orientamos.",
    overview: [
      "No todas las gestiones caben en una lista. Si debe realizar un trámite tributario o administrativo relacionado con su actividad y no sabe cómo abordarlo, podemos revisarlo con usted.",
      "Evaluamos cada solicitud para confirmar si está dentro de los servicios de la firma y, de ser así, le explicamos cómo podemos acompañarle.",
    ],
    audience: [
      "Personas y empresas con un trámite que no aparece entre los servicios descritos.",
      "Quienes no están seguros de qué gestión necesitan realizar.",
    ],
    problems: [
      "No saber qué trámite corresponde a su situación.",
      "Gestiones pendientes que se han postergado por falta de orientación.",
    ],
    benefits: [
      "Una primera orientación sobre cómo abordar su gestión.",
      "Claridad sobre si la firma puede acompañarle en ese trámite.",
      "Un solo punto de contacto para sus gestiones.",
    ],
    process: [
      {
        title: "Cuéntenos su caso",
        description: "Describa de forma general la gestión que necesita, sin incluir datos confidenciales.",
      },
      {
        title: "Evaluación",
        description: "Revisamos su solicitud y confirmamos si podemos acompañarle.",
      },
      consultationProcessTail,
    ],
    faqs: [],
    related: ["gestiones/actualizacion-nit", "asesoria/tributaria"],
    segments: ["personas_individuales", "emprendedores", "sociedades_anonimas"],
    seo: {
      title: "Otros trámites tributarios y administrativos",
      description:
        "¿Necesita apoyo con otro trámite tributario o administrativo en Guatemala? Cuéntenos su caso y NEXUS le orientará sobre cómo podemos acompañarle.",
    },
  },
];

// --- Lookups -----------------------------------------------------------------

export function getCategory(slug: string): ServiceCategory | undefined {
  return serviceCategories.find((category) => category.slug === slug);
}

export function getServicesByCategory(slug: ServiceCategorySlug): Service[] {
  return services.filter((service) => service.category === slug);
}

export function getService(category: string, slug: string): Service | undefined {
  return services.find((service) => service.category === category && service.slug === slug);
}

export function getServiceById(id: string): Service | undefined {
  return services.find((service) => service.id === id);
}

/** Resolves ids to services, dropping any that no longer exist. */
export function getServicesByIds(ids: readonly ServiceId[]): Service[] {
  return ids.flatMap((id) => getServiceById(id) ?? []);
}

export function categoryPath(slug: ServiceCategorySlug): string {
  return `/servicios/${slug}`;
}

export function servicePath(service: Pick<Service, "id">): string {
  return `/servicios/${service.id}`;
}
