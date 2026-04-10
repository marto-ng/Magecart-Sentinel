import { useState } from "react";
import { Shield, AlertTriangle, Search, Code, Terminal, ExternalLink, Loader2, Globe, FileCode, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { analyzeCode } from "./services/geminiService";
import { AnalysisResult } from "./types";
import { motion, AnimatePresence } from "motion/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function App() {
  const [code, setCode] = useState("");
  const [url, setUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState("url");

  const isValidUrl = (string: string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleAnalyze = async () => {
    let contentToAnalyze = code;

    if (activeTab === "url") {
      if (!url.trim()) {
        toast.error("Por favor, introduce una URL.");
        return;
      }

      if (!isValidUrl(url)) {
        toast.error("Formato de URL inválido. Asegúrate de incluir http:// o https://");
        return;
      }
      
      setIsAnalyzing(true);
      setResult(null);
      
      try {
        const response = await fetch("/api/fetch-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Error al obtener el contenido de la URL.");
        }
        
        const data = await response.json();
        contentToAnalyze = data.html;
      } catch (error: any) {
        toast.error(error.message || "Error al acceder a la URL.");
        setIsAnalyzing(false);
        return;
      }
    } else {
      if (!code.trim()) {
        toast.error("Por favor, introduce un fragmento de código para analizar.");
        return;
      }
      setIsAnalyzing(true);
      setResult(null);
    }

    try {
      const analysis = await analyzeCode(contentToAnalyze);
      setResult(analysis);
      toast.success("Análisis completado.");
    } catch (error) {
      toast.error("Error al analizar el contenido. Inténtalo de nuevo.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExport = () => {
    if (!result) return;

    const reportContent = `
MAGECART SENTINEL - REPORTE DE INTELIGENCIA
==========================================
Fecha: ${new Date().toLocaleString()}
URL/Origen: ${activeTab === "url" ? url : "Código Manual"}

NIVEL DE RIESGO: ${result.riesgo.toUpperCase()}

ANÁLISIS DE PELIGRO:
${result.explicación}

EVIDENCIA DETECTADA:
-------------------
${result.evidencia}

==========================================
Generado por Magecart Sentinel v1.0.4
`;

    const blob = new Blob([reportContent], { type: "text/plain" });
    const urlBlob = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = urlBlob;
    link.download = `reporte-magecart-${new Date().getTime()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(urlBlob);
    
    toast.success("Reporte exportado correctamente.");
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "Alto": return "bg-red-500/10 text-red-500 border-red-500/20";
      case "Medio": return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "Bajo": return "bg-green-500/10 text-green-500 border-green-500/20";
      default: return "bg-slate-500/10 text-slate-500 border-slate-500/20";
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-200 font-sans selection:bg-red-500/30">
      <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-12">
        {/* Header */}
        <header className="mb-8 md:mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="p-2.5 sm:p-3 bg-red-500/10 rounded-xl border border-red-500/20">
              <Shield className="w-6 h-6 sm:w-8 sm:h-8 text-red-500" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Magecart Sentinel</h1>
              <p className="text-xs sm:text-sm text-slate-400">Analizador de skimming digital y exfiltración de datos</p>
            </div>
          </div>
          <div className="flex items-center self-start md:self-auto gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-slate-900/50 rounded-full border border-slate-800">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px] sm:text-xs font-mono text-slate-400 uppercase tracking-widest">System Online</span>
          </div>
        </header>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="bg-slate-900/40 border-slate-800 backdrop-blur-sm overflow-hidden h-full flex flex-col">
              <CardHeader className="border-b border-slate-800 bg-slate-900/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4 text-slate-400" />
                    <CardTitle className="text-sm font-mono uppercase tracking-wider text-slate-300">Configuración de Escaneo</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 flex-1">
                <Tabs defaultValue="url" className="w-full" onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-2 bg-slate-950/50 border border-slate-800 h-auto p-1">
                    <TabsTrigger 
                      value="url" 
                      className="data-[state=active]:bg-red-600 data-[state=active]:text-white py-2 text-xs sm:text-sm"
                    >
                      <Globe className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                      URL Sitio
                    </TabsTrigger>
                    <TabsTrigger 
                      value="code" 
                      className="data-[state=active]:bg-red-600 data-[state=active]:text-white py-2 text-xs sm:text-sm"
                    >
                      <FileCode className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                      Manual
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="url" className="mt-6 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="url" className="text-slate-400 text-xs uppercase tracking-widest">URL del E-commerce</Label>
                      <Input
                        id="url"
                        placeholder="https://tienda-ejemplo.com"
                        className="bg-slate-950/50 border-slate-800 focus:border-red-500/50 focus:ring-red-500/20 text-slate-200"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                      />
                      <p className="text-[10px] text-slate-500 italic">
                        El sistema accederá a la URL y analizará los scripts incrustados en busca de patrones maliciosos.
                      </p>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="code" className="mt-6 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="code" className="text-slate-400 text-xs uppercase tracking-widest">Snippet de JavaScript</Label>
                      <Textarea
                        id="code"
                        placeholder="Pega aquí el código JavaScript sospechoso..."
                        className="min-h-[200px] sm:min-h-[250px] bg-slate-950/50 border-slate-800 focus:border-red-500/50 focus:ring-red-500/20 font-mono text-xs sm:text-sm p-4 resize-none placeholder:text-slate-700 text-slate-300 leading-relaxed"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                      />
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
              <div className="p-4 border-t border-slate-800 bg-slate-900/20 flex justify-end">
                <Button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="bg-red-600 hover:bg-red-700 text-white font-semibold transition-all duration-300 shadow-lg shadow-red-900/20 w-full sm:w-auto"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analizando...
                    </>
                  ) : (
                    <>
                      <Search className="mr-2 h-4 w-4" />
                      Escanear Amenazas
                    </>
                  )}
                </Button>
              </div>
            </Card>
          </motion.div>

          {/* Results Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card className="bg-slate-900/40 border-slate-800 backdrop-blur-sm h-full flex flex-col">
              <CardHeader className="border-b border-slate-800 bg-slate-900/20">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-slate-400" />
                  <CardTitle className="text-sm font-mono uppercase tracking-wider text-slate-300">Reporte de Inteligencia</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="flex-1 p-6">
                <AnimatePresence mode="wait">
                  {!result && !isAnalyzing && (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40"
                    >
                      <div className="p-4 bg-slate-800/50 rounded-full">
                        <Search className="w-12 h-12 text-slate-500" />
                      </div>
                      <div>
                        <p className="text-lg font-medium">Esperando entrada</p>
                        <p className="text-sm">Inicia un escaneo para detectar posibles vectores de ataque.</p>
                      </div>
                    </motion.div>
                  )}

                  {isAnalyzing && (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="h-full flex flex-col items-center justify-center space-y-6"
                    >
                      <div className="relative">
                        <div className="w-16 h-16 border-4 border-red-500/20 rounded-full animate-ping absolute" />
                        <div className="w-16 h-16 border-4 border-t-red-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin" />
                      </div>
                      <div className="text-center space-y-2">
                        <p className="text-sm font-mono text-red-500 animate-pulse uppercase tracking-widest">Desofuscando...</p>
                        <p className="text-xs text-slate-500">Analizando patrones de exfiltración y keylogging</p>
                      </div>
                    </motion.div>
                  )}

                  {result && (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-6"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">Nivel de Amenaza</span>
                          <Badge className={`px-4 py-1 text-sm font-bold uppercase tracking-wider border w-fit ${getRiskColor(result.riesgo)}`}>
                            {result.riesgo}
                          </Badge>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={handleExport}
                          className="border-slate-800 bg-slate-900/50 hover:bg-slate-800 text-slate-300 gap-2"
                        >
                          <Download className="w-4 h-4" />
                          Exportar TXT
                        </Button>
                      </div>

                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-yellow-500" />
                          Análisis de Peligro
                        </h3>
                        <p className="text-sm text-slate-400 leading-relaxed bg-slate-800/30 p-4 rounded-lg border border-slate-800">
                          {result.explicación}
                        </p>
                      </div>

                      <Separator className="bg-slate-800" />

                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                          <Code className="w-4 h-4 text-blue-500" />
                          Evidencia Detectada
                        </h3>
                        <ScrollArea className="h-[180px] w-full rounded-lg border border-slate-800 bg-black/40 p-4">
                          <pre className="text-xs font-mono text-blue-400 leading-relaxed whitespace-pre-wrap">
                            {result.evidencia}
                          </pre>
                        </ScrollArea>
                      </div>

                      <Alert className="bg-red-500/5 border-red-500/20">
                        <Shield className="h-4 w-4 text-red-500" />
                        <AlertTitle className="text-red-500 text-xs font-bold uppercase tracking-wider">Recomendación</AlertTitle>
                        <AlertDescription className="text-slate-400 text-xs mt-1">
                          Si el riesgo es Alto, bloquea inmediatamente el dominio de origen y audita los logs de transacciones.
                        </AlertDescription>
                      </Alert>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-600 font-mono">
            &copy; 2026 MAGE-SENTINEL v1.0.4 // CYBER-INTELLIGENCE UNIT
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-xs text-slate-500 hover:text-red-500 transition-colors flex items-center gap-1">
              Documentación <ExternalLink className="w-3 h-3" />
            </a>
            <a href="#" className="text-xs text-slate-500 hover:text-red-500 transition-colors flex items-center gap-1">
              Base de Datos <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </footer>
      </div>
      <Toaster position="bottom-right" theme="dark" />
    </div>
  );
}
