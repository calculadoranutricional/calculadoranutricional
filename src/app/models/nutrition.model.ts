export interface NutrienteInfo {
  id: string;
  nombre: string;
  unidad: string;
  descripcion: string;
  esLimite?: boolean;
}

export interface NutrientePlano extends NutrienteInfo {
  niveles: string[];
}

export interface CategoriaGrupo {
  categoria: string;
  subcategorias: string[];
}

export interface Alimento {
  id?: string;
  nombre: string;
  categoria?: string;
  subcategoria?: string;
  unidad?: string;
  esManual?: boolean;
  esPersonalizado?: boolean;
  porcionReferenciaG?: number;
  displayManual?: string;
  composicion: Record<string, number>;
}

export interface ComidaItem {
  alimento: Alimento;
  peso: number;
}

export interface UsuarioPerfil {
  nombre: string;
  nombreVisual: string;
  fantasma?: boolean;
  emoji?: string;
  fechaNacimiento?: string;
  edad?: number | null;
  peso?: number | null;
  altura?: number | null;
  vdr: Record<string, number>;
  distribucionVDR: Record<string, number>;
  distribucionTemp?: Record<string, number>;
}

export type EtiquetaComidaPersonalizada =
  | 'Desayuno'
  | 'Almuerzo'
  | 'Merienda'
  | 'Cena'
  | 'Postres y snacks'
  | 'General';

export interface ComidaPersonalizada {
  id: string;
  nombre: string;
  etiqueta: EtiquetaComidaPersonalizada;
  items: ComidaItem[];
}

export type PanelId =
  | 'panel'
  | 'panel2'
  | 'settings'
  | 'custom-food'
  | 'custom-meal'
  | 'openwiki';

export type ConfirmTipo = 'guardar' | 'eliminar' | 'restaurar' | 'alerta' | 'info';
export type ToastTipo = 'exito' | 'error' | 'info' | 'copiado';
export type ConfirmCheckboxColor = 'blue' | 'red' | 'yellow' | 'green';

export interface ConfirmCheckboxOption {
  value: string;
  label: string;
  emoji?: string;
  checked: boolean;
}

export interface ConfirmChoiceOption {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  onSelect: () => void;
}

export interface ConfirmOpcionesBoton {
  titulo?: string;
  tipo?: ConfirmTipo;
  icono?: string;
  soloAviso?: boolean;
  textoAceptar?: string;
  colorAceptar?: string;
  colorTexto?: string;
  checkboxColor?: ConfirmCheckboxColor;
  checkboxOpciones?: ConfirmCheckboxOption[];
  accionesOpciones?: ConfirmChoiceOption[];
  onAceptarSeleccion?: (seleccionados: string[]) => void;
}

export interface ConfirmacionState {
  visible: boolean;
  mostrar: boolean;
  titulo: string;
  tipo: ConfirmTipo;
  icono?: string;
  soloAviso: boolean;
  mensaje: string;
  textoAceptar: string;
  colorAceptar: string;
  colorTexto: string;
  checkboxColor?: ConfirmCheckboxColor;
  checkboxOpciones?: ConfirmCheckboxOption[];
  accionesOpciones?: ConfirmChoiceOption[];
  onAceptar?: () => void;
  onAceptarSeleccion?: (seleccionados: string[]) => void;
  onCancelar?: () => void;
}
