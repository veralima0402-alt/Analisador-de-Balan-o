import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables from .env
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set high limit for base64 file payloads
  app.use(express.json({ limit: "25mb" }));

  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // API Analyze PDF Route
  app.post("/api/analyze", async (req, res) => {
    try {
      const { fileBase64, mimeType, customApiKey, modelName } = req.body;

      if (!fileBase64) {
        return res.status(400).json({ error: "Nenhum arquivo enviado. Por favor, faça o upload de um PDF." });
      }

      // Determine API Key
      const apiKey = customApiKey?.trim() || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({
          error: "Chave de API do Gemini não configurada. Por favor, insira uma chave de API válida na interface ou certifique-se de configurar a chave GEMINI_API_KEY nas Secrets do AI Studio.",
        });
      }

      // Initialize GoogleGenAI SDK with server-side API Key
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // Remove potential data URL prefix (e.g. "data:application/pdf;base64,")
      const base64Data = fileBase64.replace(/^data:application\/[a-zA-Z+.-]+;base64,/, "");

      // Default to gemini-3.5-flash for speed, cost, and seamless usage
      const selectedModel = modelName || "gemini-3.5-flash";

      console.log(`Iniciando análise financeira com modelo: ${selectedModel}`);

      const prompt = `Analise detalhadamente o documento de demonstrações contábeis e financeiras anexado.
Extraia e calcule com a maior precisão possível os seguintes indicadores-chave de saúde financeira e rentabilidade:
- Liquidez Corrente
- Liquidez Seca
- Margem Bruta (em %)
- Margem Líquida (em %)
- ROE (Retorno sobre Patrimônio Líquido, em %)

Se alguns dados específicos necessários para esses cálculos não estiverem explicitamente visíveis (por exemplo, estoques para Liquidez Seca), faça uma estimativa razoável baseada nas características do balanço ou use zero, detalhando esta premissa no relatório escrito.

Escreva um relatório executivo contábil completo em português do Brasil no campo 'texto_relatorio'. O relatório deve ser formatado em Markdown rico de forma elegante, contendo:
1. Resumo Executivo e Diagnóstico de Saúde Geral da Empresa.
2. Detalhamento e interpretação dos índices de Liquidez (Corrente e Seca) com notas explicativas.
3. Detalhamento e interpretação dos índices de Rentabilidade (Margem Bruta, Margem Líquida e ROE) com notas explicativas.
4. Plano de Ação Estratégico e Recomendações do CFO (recomendações de gestão de capital, redução de custos, alavancagem ou capital de giro).

Gere também outros indicadores relevantes encontrados (como Endividamento Geral, Margem Operacional, Giro do Ativo ou EBITDA) no campo 'outros_indicadores'.`;

      const response = await ai.models.generateContent({
        model: selectedModel,
        contents: [
          {
            inlineData: {
              mimeType: mimeType || "application/pdf",
              data: base64Data,
            },
          },
          prompt
        ],
        config: {
          systemInstruction: "Você é um CFO virtual de elite, consultor financeiro sênior e contador certificado (CRC). Seu papel é ler demonstrações financeiras complexas (Balanço Patrimonial, DRE, DFC) e gerar uma análise executiva precisa, acompanhada de indicadores numéricos rigorosamente extraídos estruturados em formato JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              texto_relatorio: {
                type: Type.STRING,
                description: "O relatório executivo completo em português do Brasil contendo diagnóstico detalhado formatado em Markdown.",
              },
              dados_graficos: {
                type: Type.OBJECT,
                properties: {
                  "Liquidez Corrente": {
                    type: Type.NUMBER,
                    description: "Índice de liquidez corrente (ex: 1.48)",
                  },
                  "Liquidez Seca": {
                    type: Type.NUMBER,
                    description: "Índice de liquidez seca (ex: 1.15)",
                  },
                  "Margem Bruta": {
                    type: Type.NUMBER,
                    description: "Margem bruta em porcentagem (ex: 42.5)",
                  },
                  "Margem Líquida": {
                    type: Type.NUMBER,
                    description: "Margem líquida em porcentagem (ex: 11.2)",
                  },
                  "ROE": {
                    type: Type.NUMBER,
                    description: "Retorno sobre o patrimônio líquido (ROE) em porcentagem (ex: 16.5)",
                  },
                },
                required: ["Liquidez Corrente", "Liquidez Seca", "Margem Bruta", "Margem Líquida", "ROE"],
              },
              resumo_executivo: {
                type: Type.STRING,
                description: "Um breve resumo executivo de 2 a 3 frases com a conclusão principal sobre a saúde financeira.",
              },
              outros_indicadores: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    nome: { type: Type.STRING },
                    valor: { type: Type.NUMBER },
                    unidade: { type: Type.STRING, description: "Unidade de medida, ex: '%', 'x', 'R$'" },
                    interpretacao: { type: Type.STRING, description: "Avaliação qualitativa, ex: 'Excelente', 'Regular', 'Crítico'" }
                  },
                  required: ["nome", "valor", "unidade", "interpretacao"]
                },
                description: "Lista de outros indicadores relevantes encontrados na análise."
              }
            },
            required: ["texto_relatorio", "dados_graficos", "resumo_executivo"],
          },
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Nenhum dado foi retornado pelo modelo Gemini.");
      }

      const parsedData = JSON.parse(responseText);
      return res.json(parsedData);

    } catch (error: any) {
      console.error("Erro no processamento do diagnóstico financeiro:", error);
      return res.status(500).json({
        error: error.message || "Ocorreu um erro interno durante a análise do documento.",
      });
    }
  });

  // Serve static assets and frontend router in production; Vite in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
