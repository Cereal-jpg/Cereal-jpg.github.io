/* Spanish text. English lives in index.html; each key matches a data-t attribute there.
   Titles are lists because every line animates on its own. */
const ES = {
  more: 'Ver detalle',
  close: 'Cerrar',
  see: 'Ver proyectos',
  and: 'y',
  cvtext: 'CV en PDF',
  code: 'Código',
  prob: 'El problema',
  did: 'Qué hice',
  did2: 'Qué hicimos',
  role: 'Mi parte',
  res: 'El resultado',
  res2: 'Estado',
  dec: 'La decisión',
  incl: 'Qué incluye',
  meas: 'Cómo lo mediré',
  type: 'Tipo',
  tools: 'Herramientas',
  hello: 'Hago modelos de Machine Learning y las herramientas para usarlos. Me estoy especializando en riesgo de crédito.',

  optimizert: ['Vaciar', 'un barco', 'de granos'],
  optimizerp:
    'Un modelo predictivo que propone qué máquina va a cada bodega. En APM Terminals Callao subió la descarga en unas 150 toneladas por hora en cada turno y ganó un premio Lean Initiative.',
  optimizerh: 'Vaciar un barco de granos',
  optimizerl: 'Un modelo que predice cuántas máquinas hacen falta y lo convierte en un plan que los planificadores pueden seguir.',
  optimizerprob:
    'Varias naves llegan a la vez y comparten las mismas máquinas, que no pueden estorbarse. Además, el servidor de la empresa no tenía internet.',
  optimizerdid:
    'Modelé la demanda de máquinas cuando las naves coinciden, programé la simulación que arma el reparto y la convertí en una aplicación web que TI instala sin conexión.',
  optimizerres:
    'La descarga del Muelle 11 subió en unas 150 toneladas por hora en cada turno. Operaciones la usó para planificar naves, y recibió un premio Lean Initiative.',
  optimizertype: 'Proyecto de trabajo, APM Terminals Callao',

  articlet: ['Predecir', 'sin mirar', 'el futuro'],
  articlep:
    'Artículo de investigación, en revisión: una forma reproducible de predecir cuántos contenedores por hora mueve una grúa de puerto. Reduce el error en 13.3% frente al promedio reciente.',
  articleh: 'Predecir sin mirar el futuro',
  articlel: 'Un procedimiento para entrenar y evaluar modelos de rendimiento de grúas que otros terminales pueden repetir.',
  articleprob: 'Un modelo puede parecer muy bueno solo porque usó datos que se conocen después del trabajo.',
  articledid:
    'Dividí los datos por fecha y por barco, calculé los promedios pasados solo con turnos terminados y comparé los modelos contra referencias simples. Las máquinas asignadas salen del turno ejecutado, en lugar de su plan.',
  articleres:
    'Un error promedio de 1.96 movimientos por hora en el periodo de prueba, 13.3% menos que el promedio de 30 días (intervalo del 95%: 5.3% a 20.5%). Ridge, un modelo lineal simple, rindió igual que XGBoost y SVR.',
  articleres2: 'Enviado, en revisión.',

  busest: ['¿Cuándo', 'llegará', 'el bus?'],
  busesp:
    'Un modelo que dice, en cualquier paradero de Cusco, a cuántos minutos está cada bus. Falla por 1.9 minutos en promedio, 20.8% menos que el promedio histórico. Proyecto en equipo.',
  busesh: '¿Cuándo llegará el bus?',
  busesl: 'Un solo modelo para cualquier par de puntos de una ruta de 18, entrenado con un mes de registros y el GPS de 45 buses.',
  busesprob: 'El horario es fijo, pero el tráfico no. En promedio, el horario falla por 3.3 minutos.',
  busesrole: 'Hice el análisis exploratorio, validé los resultados y construí la demo en vivo, que también muestra un rango para cada llegada.',
  busesdid2: 'Comparamos ocho algoritmos con tres referencias, probando siempre en días posteriores.',
  busesres:
    'Random Forest falla por 1.90 minutos, frente a 2.40 del promedio histórico. En la demo, el 81% de las llegadas cae dentro del rango, que apunta a 80%.',
  busestype: 'Universidad, equipo de cuatro',

  creditt: ['¿Se pagará', 'este', 'préstamo?'],
  creditp: 'Lo que construyo ahora: un modelo que estima la probabilidad de impago, explica cada decisión y se consulta desde una API.',
  credith: '¿Se pagará este préstamo?',
  creditl: 'Mi proyecto de especialización. Esta página dice qué tendrá que demostrar, y aquí irán los resultados.',
  creditprob: 'Aprobar o rechazar un préstamo, sabiendo que cada error cuesta distinto.',
  creditdid: 'Regresión logística, el estándar de la banca, contra LightGBM. Una explicación de cada decisión con SHAP y una API con pruebas.',
  creditmeas: 'Si ordena bien a los clientes, si una probabilidad de 5% de verdad significa 5%, y si sigue funcionando en meses posteriores.',
  creditres2: 'En construcción, con datos públicos.',

  voicet: ['Entender', 'qué pide', 'una voz'],
  voicep:
    'Un modelo que escucha en español a un cliente del banco y reconoce su pedido entre 14 posibles. Proyecto universitario en equipo: yo entrené los modelos y busqué los mejores hiperparámetros.',
  voiceh: 'Entender qué pide una voz',
  voicel: 'Un modelo que escucha en español a un cliente del banco y reconoce su pedido entre 14 posibles.',
  voiceprob: 'Lo usual es encadenar dos modelos: uno pasa la voz a texto y otro la clasifica.',
  voicerole: 'Entrené los modelos y busqué los mejores hiperparámetros.',
  voicedid2: 'Comparamos tres diseños con grabaciones en español: esa cadena, un Whisper congelado que escucha directo y Whisper ajustado con LoRA.',
  voiceres: 'El modelo con LoRA llegó a un F1 de 0.896 entrenando solo el 0.21% de sus parámetros. La cadena logró 0.918.',
  voicetype: 'Universidad, en equipo',

  contactt: ['Conversemos'],
  contact1:
    'Estudié Ingeniería Informática en la PUCP y fui practicante de Business Intelligence más de un año en APM Terminals Callao. Ahí también automaticé reportes que tomaban dos días y ahora salen en 30 minutos.',
  contact2: 'Busco un puesto de ML Engineer o Data Scientist junior, idealmente en riesgo de crédito, desde enero de 2027.',
};
