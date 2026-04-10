export type RiskLevel = 'Bajo' | 'Medio' | 'Alto';

export interface AnalysisResult {
  riesgo: RiskLevel;
  evidencia: string;
  explicación: string;
  detalles_especificos?: {
    transmision_texto_plano: boolean;
    fuga_url: boolean;
    scripts_terceros_intrusivos: boolean;
  };
}
