import { useState, useRef } from "react";
import {
  TrendingUp,
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Lock,
  Settings,
  ChevronDown,
  ChevronUp,
  Download,
  Sparkles,
  RefreshCw,
  Building2,
  Activity,
  Percent,
  FileSpreadsheet,
  Eye,
  LogOut,
  Info
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from "recharts";
import Markdown from "react-markdown";
import { motion, AnimatePresence } from "motion/react";
import { AnalysisResponse, UploadedFileInfo } from "./types";
import { demoAnalysisData } from "./demoData";

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [customApiKey, setCustomApiKey] = useState<string>("");
  const [modelName, setModelName] = useState<string>("gemini-3.5-flash");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>("");
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to format values
  const formatValue = (val: number, unit: string) => {
    if (unit === "%") {
      return `${val.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 })}%`;
    }
    if (unit === "x") {
      return `${val.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}x`;
    }
    if (unit === "R$") {
      return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }
    return val.toLocaleString("pt-BR");
  };

  // Convert files to base64
  const processFile = (selectedFile: File) => {
    if (selectedFile.type !== "application/pdf") {
      setError("Por favor, selecione apenas arquivos PDF contendo as demonstrações contábeis.");
      return;
    }
    setFile(selectedFile);
    setError(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target && event.target.result) {
        setFileBase64(event.target.result as string);
      }
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleLoadDemo = () => {
    setIsLoading(true);
    setLoadingStep("Carregando demonstração estruturada...");
    setTimeout(() => {
      setAnalysisResult(demoAnalysisData);
      setFile({ name: "Demonstracoes_Alpha_SA.pdf", size: 1245000, type: "application/pdf" } as File);
      setError(null);
      setIsLoading(false);
    }, 800);
  };

  const handleStartAnalysis = async () => {
    if (!fileBase64) {
      setError("Por favor, envie um arquivo PDF primeiro.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    const steps = [
      "Lendo e digitalizando demonstrações contábeis...",
      "Isolando Balanço Patrimonial, DRE e Demonstração do Fluxo de Caixa...",
      "Calculando margens operacionais e índices de liquidez...",
      "Sistematizando o retorno do capital próprio (ROE) com DuPont...",
      "Redigindo diagnóstico estratégico e plano de ação CFO...",
    ];

    let stepIdx = 0;
    setLoadingStep(steps[0]);

    const progressInterval = setInterval(() => {
      if (stepIdx < steps.length - 1) {
        stepIdx++;
        setLoadingStep(steps[stepIdx]);
      }
    }, 5000);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileBase64: fileBase64,
          mimeType: "application/pdf",
          customApiKey: customApiKey || undefined,
          modelName: modelName,
        }),
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Falha ao processar o diagnóstico financeiro.");
      }

      const data = await response.json();
      setAnalysisResult(data);
    } catch (err: any) {
      clearInterval(progressInterval);
      setError(err.message || "Ocorreu um erro ao conectar-se ao serviço de IA. Verifique as configurações de chave e tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setFileBase64(null);
    setAnalysisResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePrint = () => {
    window.print();
  };

  // Prepare Recharts data
  const liquidezChartData = analysisResult ? [
    {
      name: "Liquidez Corrente",
      "Índice": analysisResult.dados_graficos["Liquidez Corrente"] || 0,
      color: "#4f46e5"
    },
    {
      name: "Liquidez Seca",
      "Índice": analysisResult.dados_graficos["Liquidez Seca"] || 0,
      color: "#818cf8"
    }
  ] : [];

  const rentabilidadeChartData = analysisResult ? [
    {
      name: "Margem Bruta",
      "Margem (%)": analysisResult.dados_graficos["Margem Bruta"] || 0,
      color: "#059669"
    },
    {
      name: "Margem Líquida",
      "Margem (%)": analysisResult.dados_graficos["Margem Líquida"] || 0,
      color: "#10b981"
    },
    {
      name: "Retorno s/ PL (ROE)",
      "Margem (%)": analysisResult.dados_graficos["ROE"] || 0,
      color: "#34d399"
    }
  ] : [];

  // Custom components for Markdown styling
  const markdownRenderers = {
    h1: ({ children }: any) => <h1 id="relatorio-titulo" className="text-2xl font-bold tracking-tight text-slate-900 mt-8 mb-4 border-b border-slate-100 pb-2">{children}</h1>,
    h2: ({ children }: any) => <h2 className="text-xl font-semibold tracking-tight text-slate-800 mt-6 mb-3">{children}</h2>,
    h3: ({ children }: any) => <h3 className="text-lg font-semibold tracking-tight text-slate-800 mt-5 mb-2">{children}</h3>,
    p: ({ children }: any) => <p className="text-slate-600 leading-relaxed mb-4 text-justify">{children}</p>,
    ul: ({ children }: any) => <ul className="list-disc pl-5 space-y-2 text-slate-600 mb-4">{children}</ul>,
    ol: ({ children }: any) => <ol className="list-decimal pl-5 space-y-2 text-slate-600 mb-4">{children}</ol>,
    li: ({ children }: any) => <li className="pl-1 leading-relaxed">{children}</li>,
    table: ({ children }: any) => (
      <div className="overflow-x-auto my-6 rounded-lg border border-slate-200 shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }: any) => <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">{children}</thead>,
    tbody: ({ children }: any) => <tbody className="divide-y divide-slate-200 bg-white">{children}</tbody>,
    tr: ({ children }: any) => <tr className="hover:bg-slate-50 transition-colors">{children}</tr>,
    th: ({ children }: any) => <th className="px-4 py-3 font-medium text-slate-700">{children}</th>,
    td: ({ children }: any) => <td className="px-4 py-3 text-slate-600 font-medium">{children}</td>,
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-slate-700 bg-emerald-50/50 py-3 rounded-r-md my-5">{children}</blockquote>
    ),
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col antialiased">
      {/* Header Panel */}
      <header id="header-diagnostico" className="bg-white border-b border-slate-200 py-5 px-6 sticky top-0 z-10 print:hidden shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-md shadow-indigo-100">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                Diagnóstico Financeiro Executivo
              </h1>
              <p className="text-xs text-slate-500 font-medium tracking-wide uppercase">
                CFO Virtual IA • Análise de Demonstrativos Contábeis
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!analysisResult && (
              <button
                id="btn-load-demo"
                onClick={handleLoadDemo}
                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-all border border-slate-200"
              >
                <Eye className="h-4 w-4 text-indigo-600" />
                Visualizar Exemplo (Alpha S.A.)
              </button>
            )}
            {analysisResult && (
              <button
                id="btn-reset-analysis"
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-all border border-rose-200"
              >
                <LogOut className="h-4 w-4" />
                Analisar Outro Documento
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 flex flex-col gap-6">
        <AnimatePresence mode="wait">
          {!analysisResult ? (
            /* Upload / Configuration Screen */
            <motion.div
              key="setup-screen"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              {/* File Uploader Container */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                <div
                  id="drag-drop-zone"
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`bg-white border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer relative min-h-[350px] ${
                    dragActive
                      ? "border-indigo-600 bg-indigo-50/40"
                      : "border-slate-200 hover:border-indigo-400 hover:bg-slate-50/50"
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="application/pdf"
                    className="hidden"
                  />
                  
                  <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full mb-4">
                    <UploadCloud className="h-10 w-10" />
                  </div>
                  
                  <h3 className="text-lg font-bold text-slate-800 mb-1">
                    Arraste suas Demonstrações Contábeis
                  </h3>
                  <p className="text-sm text-slate-500 max-w-md mb-6 leading-relaxed">
                    Envie o relatório em formato <strong className="text-indigo-600">PDF</strong> (Balanço Patrimonial, DRE, DFC ou relatórios de auditoria integrados).
                  </p>

                  {file ? (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center gap-3 w-full max-w-md text-left">
                      <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
                        <FileText className="h-6 w-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-slate-500 font-mono">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <div className="text-emerald-600 p-1">
                        <CheckCircle2 className="h-5 w-5" />
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm shadow-md shadow-indigo-100 transition-all"
                    >
                      Selecionar Arquivo PDF
                    </button>
                  )}
                </div>

                {/* Info Card */}
                <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 flex gap-3 text-sm text-amber-900 leading-relaxed">
                  <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Nota sobre Privacidade:</span> Seus dados e demonstrações são processados de forma privada na infraestrutura do Google Gemini API e não são mantidos para treinamento público.
                  </div>
                </div>
              </div>

              {/* Action and Advanced Settings Sidebar */}
              <div className="flex flex-col gap-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                  <h3 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                    Configuração do Diagnóstico
                  </h3>

                  {/* Settings Accordion Header */}
                  <button
                    type="button"
                    onClick={() => setShowSettings(!showSettings)}
                    className="flex items-center justify-between w-full py-2 border-b border-slate-100 text-slate-700 hover:text-slate-900 transition-colors"
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold">
                      <Settings className="h-4 w-4 text-indigo-600" />
                      Parâmetros do Motor IA
                    </span>
                    {showSettings ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>

                  <AnimatePresence>
                    {showSettings && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden flex flex-col gap-4 pt-2"
                      >
                        {/* API Key Inputs (Standard Safe flow) */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                            <Lock className="h-3 w-3" />
                            Chave API Gemini (Opcional)
                          </label>
                          <input
                            type="password"
                            placeholder="Deixe em branco para usar a chave padrão"
                            value={customApiKey}
                            onChange={(e) => setCustomApiKey(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-mono"
                          />
                          <p className="text-[10px] text-slate-400 leading-normal">
                            Por padrão, o sistema utiliza a chave de API segura injetada na plataforma. Se preferir, insira sua própria chave.
                          </p>
                        </div>

                        {/* Model Selector */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500 uppercase">
                            Modelo Generativo
                          </label>
                          <select
                            value={modelName}
                            onChange={(e) => setModelName(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                          >
                            <option value="gemini-3.5-flash">Gemini 3.5 Flash (Ultrarrápido • Padrão)</option>
                            <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Raciocínio Financeiro Avançado)</option>
                          </select>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Primary Trigger Button */}
                  <button
                    id="btn-run-analysis"
                    disabled={!fileBase64 || isLoading}
                    onClick={handleStartAnalysis}
                    className={`w-full flex items-center justify-center gap-2 py-3 px-4 font-bold rounded-xl text-sm transition-all shadow-md ${
                      fileBase64 && !isLoading
                        ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100 cursor-pointer"
                        : "bg-slate-100 text-slate-400 shadow-none cursor-not-allowed"
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin text-white" />
                        <span>Processando Relatório...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        <span>Iniciar Análise Financeira</span>
                      </>
                    )}
                  </button>

                  {/* Error Pane */}
                  {error && (
                    <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex gap-3 text-xs leading-relaxed text-rose-800">
                      <AlertCircle className="h-4.5 w-4.5 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Ocorreu um erro:</span> {error}
                      </div>
                    </div>
                  )}

                  {/* Quick Guide */}
                  <div className="text-xs text-slate-500 leading-relaxed border-t border-slate-100 pt-4 flex flex-col gap-1.5">
                    <span className="font-bold text-slate-700">Dica Contábil:</span>
                    <span>Para melhores resultados, certifique-se de que o arquivo contém a folha consolidada do Balanço (Passivo e Ativo) e a Demonstração de Resultados do Exercício (DRE).</span>
                  </div>
                </div>

                {/* Sample visualizer shortcut */}
                <div className="bg-slate-100 border border-slate-200 rounded-2xl p-5 text-center flex flex-col items-center gap-3">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div className="text-xs leading-relaxed text-slate-600">
                    Não tem uma demonstração em mãos? Teste a experiência completa agora com os relatórios consolidados do exemplo.
                  </div>
                  <button
                    onClick={handleLoadDemo}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
                  >
                    Carregar demonstração de teste →
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            /* Results & Visual Analytics Dashboard Screen */
            <motion.div
              key="results-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col gap-6"
            >
              {/* Executive Summary Banner */}
              <div id="resumo-conclusivo" className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 md:p-8 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                  <TrendingUp className="h-48 w-48 text-indigo-500" />
                </div>
                <div className="flex-1 flex flex-col gap-2 relative z-10">
                  <div className="flex items-center gap-2">
                    <span className="bg-indigo-500/25 border border-indigo-400/30 text-indigo-300 text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      Diagnóstico Concluído
                    </span>
                    <span className="text-slate-400 text-xs font-medium">
                      Analisado com {modelName.replace("gemini-", "Gemini ")}
                    </span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold tracking-tight">
                    Análise e Parecer do CFO Virtual
                  </h2>
                  <p className="text-slate-300 text-sm md:text-base leading-relaxed max-w-3xl">
                    {analysisResult.resumo_executivo}
                  </p>
                </div>
                {file && (
                  <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl px-5 py-4 min-w-[200px] flex flex-col gap-1 relative z-10 self-stretch justify-center">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Documento Fonte</span>
                    <span className="text-sm font-semibold truncate max-w-[180px]">{file.name}</span>
                    <span className="text-xs text-indigo-300 font-mono">{(file.size / 1024 / 1024).toFixed(2)} MB • PDF</span>
                  </div>
                )}
              </div>

              {/* Core Indicators Highlight Cards */}
              <div id="indicadores-cards" className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {/* Liquidez Corrente Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between hover:shadow-md transition-all gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Liquidez Corrente</span>
                    <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg"><Activity className="h-4 w-4" /></span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                      {formatValue(analysisResult.dados_graficos["Liquidez Corrente"], "x")}
                    </h3>
                    <p className="text-[10px] font-semibold text-slate-400 mt-1 uppercase">
                      Meta Recomendada: &gt; 1.5x
                    </p>
                  </div>
                </div>

                {/* Liquidez Seca Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between hover:shadow-md transition-all gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Liquidez Seca</span>
                    <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg"><FileSpreadsheet className="h-4 w-4" /></span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                      {formatValue(analysisResult.dados_graficos["Liquidez Seca"], "x")}
                    </h3>
                    <p className="text-[10px] font-semibold text-slate-400 mt-1 uppercase">
                      Meta Recomendada: &gt; 1.0x
                    </p>
                  </div>
                </div>

                {/* Margem Bruta Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between hover:shadow-md transition-all gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Margem Bruta</span>
                    <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg"><Percent className="h-4 w-4" /></span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                      {formatValue(analysisResult.dados_graficos["Margem Bruta"], "%")}
                    </h3>
                    <p className="text-[10px] font-semibold text-slate-400 mt-1 uppercase">
                      Lucratividade Industrial
                    </p>
                  </div>
                </div>

                {/* Margem Líquida Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between hover:shadow-md transition-all gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Margem Líquida</span>
                    <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg"><TrendingUp className="h-4 w-4" /></span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                      {formatValue(analysisResult.dados_graficos["Margem Líquida"], "%")}
                    </h3>
                    <p className="text-[10px] font-semibold text-slate-400 mt-1 uppercase">
                      Rentabilidade de Vendas
                    </p>
                  </div>
                </div>

                {/* ROE Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between hover:shadow-md transition-all col-span-2 md:col-span-1 gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">ROE (Retorno s/ PL)</span>
                    <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg"><Building2 className="h-4 w-4" /></span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                      {formatValue(analysisResult.dados_graficos["ROE"], "%")}
                    </h3>
                    <p className="text-[10px] font-semibold text-slate-400 mt-1 uppercase">
                      Retorno p/ Acionista
                    </p>
                  </div>
                </div>
              </div>

              {/* Graphical Visualizations & Dynamic Tables */}
              <div id="graficos-financeiros" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Health & Liquidity Index Chart */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                  <div className="flex flex-col">
                    <h3 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                      Solvência & Cobertura
                    </h3>
                    <h4 className="text-lg font-bold text-slate-900">
                      Indicadores de Liquidez de Curto Prazo
                    </h4>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={liquidezChartData}
                        margin={{ top: 20, right: 10, left: -20, bottom: 5 }}
                        barSize={40}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} domain={[0, "auto"]} />
                        <Tooltip
                          cursor={{ fill: "#f8fafc" }}
                          contentStyle={{ backgroundColor: "white", borderRadius: "12px", border: "1px solid #e2e8f0" }}
                        />
                        <ReferenceLine y={1.0} stroke="#f43f5e" strokeDasharray="3 3" label={{ value: "Limite Solvência (1.0x)", fill: "#f43f5e", position: "top", fontSize: 10 }} />
                        <Bar dataKey="Índice" fill="#4f46e5" radius={[8, 8, 0, 0]}>
                          {liquidezChartData.map((entry, index) => (
                            <Bar key={`bar-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Profitability Index Chart */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                  <div className="flex flex-col">
                    <h3 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                      Geração de Valor & Lucro
                    </h3>
                    <h4 className="text-lg font-bold text-slate-900">
                      Rentabilidade e Margens (%)
                    </h4>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={rentabilidadeChartData}
                        margin={{ top: 20, right: 10, left: -20, bottom: 5 }}
                        barSize={40}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} unit="%" />
                        <Tooltip
                          cursor={{ fill: "#f8fafc" }}
                          contentStyle={{ backgroundColor: "white", borderRadius: "12px", border: "1px solid #e2e8f0" }}
                        />
                        <Bar dataKey="Margem (%)" fill="#059669" radius={[8, 8, 0, 0]}>
                          {rentabilidadeChartData.map((entry, index) => (
                            <Bar key={`bar-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Other indicators extracted Table */}
              {analysisResult.outros_indicadores && analysisResult.outros_indicadores.length > 0 && (
                <div id="outros-indicadores-tabela" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                  <div>
                    <h3 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                      Monitoramento Financeiro Extra
                    </h3>
                    <h4 className="text-lg font-bold text-slate-900">
                      Outros Indicadores Encontrados ou Estimados
                    </h4>
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-slate-100">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs">
                        <tr>
                          <th className="px-5 py-3">Indicador</th>
                          <th className="px-5 py-3 text-right">Valor Calculado</th>
                          <th className="px-5 py-3 text-center">Status / Classificação</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {analysisResult.outros_indicadores.map((ind, index) => (
                          <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-5 py-4 font-semibold text-slate-800">{ind.nome}</td>
                            <td className="px-5 py-4 text-right font-mono font-bold text-slate-900">
                              {formatValue(ind.valor, ind.unidade)}
                            </td>
                            <td className="px-5 py-4 text-center">
                              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                                ind.interpretacao.toLowerCase().includes("excelente") || ind.interpretacao.toLowerCase().includes("saudável") || ind.interpretacao.toLowerCase().includes("ótimo")
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                  : ind.interpretacao.toLowerCase().includes("regular") || ind.interpretacao.toLowerCase().includes("alerta")
                                  ? "bg-amber-50 text-amber-700 border border-amber-100"
                                  : "bg-rose-50 text-rose-700 border border-rose-100"
                              }`}>
                                {ind.interpretacao}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Comprehensive Strategic CFO Text Diagnosis */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col gap-6 print:shadow-none print:border-none">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 print:hidden">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-indigo-600" />
                    <h3 className="text-lg font-bold text-slate-900">
                      Parecer Contábil & Relatório Executivo
                    </h3>
                  </div>
                  <button
                    id="btn-print-report"
                    onClick={handlePrint}
                    className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-all border border-slate-200"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Exportar Relatório (PDF / Imprimir)
                  </button>
                </div>

                <div className="prose prose-slate max-w-none print:p-0">
                  <Markdown components={markdownRenderers}>
                    {analysisResult.texto_relatorio}
                  </Markdown>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer info */}
      <footer className="bg-slate-100 border-t border-slate-200 py-6 text-center text-xs text-slate-400 font-medium print:hidden mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            © 2026 Diagnóstico Financeiro Executivo — Powered by Google Gemini.
          </div>
          <div className="flex gap-4">
            <span>Privacidade Assegurada</span>
            <span>•</span>
            <span>Segurança de Dados</span>
          </div>
        </div>
      </footer>

      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            id="loading-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-8 max-w-md w-full flex flex-col items-center gap-6 shadow-2xl"
            >
              <div className="relative">
                <div className="h-16 w-16 border-4 border-indigo-100 rounded-full animate-pulse"></div>
                <RefreshCw className="h-10 w-10 text-indigo-600 animate-spin absolute inset-0 m-auto" />
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="text-lg font-bold text-slate-900">
                  Gerando Diagnóstico Executivo
                </h3>
                <p className="text-sm text-slate-500 font-medium font-mono min-h-[40px] px-4">
                  {loadingStep}
                </p>
              </div>

              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <motion.div
                  className="bg-indigo-600 h-full rounded-full"
                  initial={{ width: "10%" }}
                  animate={{ width: "95%" }}
                  transition={{ duration: 15, ease: "easeOut" }}
                ></motion.div>
              </div>

              <p className="text-[10px] text-slate-400">
                Isso pode levar de 30 a 60 segundos dependendo do tamanho das demonstrações.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
