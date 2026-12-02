export type CarreraId =
  | 'C01' | 'C02' | 'C03' | 'C04' | 'C05' | 'C06' | 'C07' | 'C08' | 'C09' | 'C10'
  | 'C11' | 'C12' | 'C13' | 'C14' | 'C15' | 'C16' | 'C17' | 'C18' | 'C19' | 'C20'
  | 'C21' | 'C22' | 'C23' | 'C24' | 'C25' | 'C26' | 'C27' | 'C28' | 'C29' | 'C30'
  | 'C31' | 'C32' | 'C33' | 'C34' | 'C35' | 'C36' | 'C37' | 'C38' | 'C39' | 'C40';

export type RiasecCode = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';

export type TipoPrograma = 'Carrera universitaria' | 'Programa técnico';

export type AreaCarrera =
  | 'Tecnología'
  | 'Ingeniería'
  | 'Salud'
  | 'Negocios'
  | 'Sociales y comunicación'
  | 'Arte y diseño'
  | 'Industria'
  | 'Servicios';

export type NotaPeru = 'AD' | 'A' | 'B' | 'C';

export type CursoEscolar =
  | 'Matemática'
  | 'Comunicación'
  | 'Ciencia y Tecnología'
  | 'Ciencias Sociales'
  | 'Inglés'
  | 'Arte y Cultura'
  | 'Educación para el Trabajo';

export type VisualThemePreset =
  | 'tech-blueprint'
  | 'engineering-kraft'
  | 'health-botanical'
  | 'business-editorial'
  | 'social-parchment'
  | 'creative-collage'
  | 'industry-workshop'
  | 'hospitality-sunlit';

export interface CareerVisualTheme {
  preset: VisualThemePreset;
  canvasBg: string;
  surfaceBg: string;
  accent: string;
  accentSoft: string;
  inkColor: string;
  promptAtmosphere: string;
  paperMotifs: [string, string, string];
}

export interface CarreraBase {
  id: CarreraId;
  slug: string;
  nombre: string;
  tipo: TipoPrograma;
  area: AreaCarrera;
  duracionAnios: number;
  pensionMinSoles: number;
  pensionMaxSoles: number;
  requisitos: string[];
  cursosRelacionados: CursoEscolar[];
  interesesAfines: string[];
  salidasLaborales: string[];
}

export interface TemaClaveSimple {
  titulo: string;
  explicacion: string;
}

export interface CarreraEditorial {
  riasecCodes: [RiasecCode, RiasecCode] | [RiasecCode, RiasecCode, RiasecCode];
  visualTheme: CareerVisualTheme;
  resumenSimple: string;
  unDiaEnLaVida: string[];
  temasClaveSimple: TemaClaveSimple[];
  guionResumenSol: string;
  guionDiaSol: string;
  preguntasSugeridasMiniChat: [string, string];
}

export type Carrera = CarreraBase & CarreraEditorial;

export interface CarreraAssetPaths {
  card: string;
  heroIsometrico: string;
  escenaDia: string;
  escenaEstudio: string;
  escenaFamilia: string;
  momentoUno: string;
  momentoDos: string;
  momentoTres: string;
  audioResumen: string;
  audioDia: string;
}

export interface PerfilEstudiante {
  id: string;
  edad: number;
  grado: string;
  ciudad: string;
  intereses: string[];
  fortalezas: string[];
  notas: Record<CursoEscolar, NotaPeru>;
  presupuestoMensualSoles: number;
  preferencia: string;
  preocupacion: string;
}

export type WorkyPhase = 'chat' | 'opciones' | 'recorrido';

export type TourTab = 'dia' | 'estudio' | 'familia';

export type EtiquetaAfinidad =
  | 'Afinidad muy alta'
  | 'Buen equilibrio práctico'
  | 'Alternativa a explorar';

export interface RecomendacionItem {
  slug: string;
  etiquetaAfinidad: EtiquetaAfinidad;
  porQueEncaja: string;
}

export interface EmitirRecomendacionesPayload {
  resumenHallazgos: string;
  invitacionFamilia: string;
  recomendaciones: [RecomendacionItem, RecomendacionItem, RecomendacionItem];
}
