export type RiskLevel = 'Bajo' | 'Medio' | 'Alto';

export interface AnalysisResult {
  riesgo: RiskLevel;
  evidencia: string;
  explicación: string;
}
