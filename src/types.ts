export interface FinancialIndicators {
  "Liquidez Corrente": number;
  "Liquidez Seca": number;
  "Margem Bruta": number;
  "Margem Líquida": number;
  "ROE": number;
  [key: string]: number; // Allow dynamic additions
}

export interface AnalysisResponse {
  texto_relatorio: string;
  dados_graficos: FinancialIndicators;
  outros_indicadores?: Array<{
    nome: string;
    valor: number;
    unidade: string;
    interpretacao: string;
  }>;
  resumo_executivo?: string;
  error?: string;
}

export interface UploadedFileInfo {
  name: string;
  size: number;
  type: string;
}
