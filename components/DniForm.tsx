"use client";

import { useState, useEffect } from "react";
import { AgentePolizaService } from "@/lib/api";
import { Upload, FileImage, Loader2, User, Calendar, Heart, FileText, Copy, Check, Hash, ChevronLeft, ChevronRight, AlertCircle, X, FileCheck } from "lucide-react";

const RenderField = ({ label, value, icon: Icon }: { label: string, value: string | null, icon?: any }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        if (value) {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-end">
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    {Icon && <Icon className="w-3 h-3" />}
                    {label}
                </label>
                {value && (
                    <button
                        onClick={handleCopy}
                        className="text-gray-500 hover:text-white transition-colors p-1 rounded-md hover:bg-white/10 flex items-center gap-1"
                        title="Copiar"
                        type="button"
                    >
                        {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                )}
            </div>
            <input
                type="text"
                readOnly
                value={value || ""}
                className="bg-austral-blue-navy/50 border border-austral-blue-navy text-white text-sm rounded-lg focus:ring-austral-red focus:border-austral-red block w-full p-2.5"
            />
        </div>
    );
};

export const DniForm = () => {
    // Estado para múltiples archivos
    const [files, setFiles] = useState<File[]>([]);
    const [results, setResults] = useState<any[]>([]);

    // Estado de procesamiento
    const [loading, setLoading] = useState(false);
    const [processingIndex, setProcessingIndex] = useState<number>(0);
    const [currentFileProcessing, setCurrentFileProcessing] = useState<string>("");
    const [error, setError] = useState<string | null>(null);

    // Estado de navegación de resultados
    const [currentResultIndex, setCurrentResultIndex] = useState<number>(0);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFiles(Array.from(e.target.files));
            setResults([]);
            setCurrentResultIndex(0);
            setError(null);
        }
    };

    const removeFile = (index: number) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (files.length === 0) return;

        setLoading(true);
        setError(null);
        setResults([]);
        setProcessingIndex(0);

        const newResults: any[] = [];

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            setProcessingIndex(i);
            setCurrentFileProcessing(file.name);

            try {
                const data = await AgentePolizaService.extractIdentityData(file);
                // Crear URL para preview
                const previewUrl = URL.createObjectURL(file);
                const resultItem = { ...data, fileName: file.name, success: true, previewUrl };
                newResults.push(resultItem);
                setResults(prev => [...prev, resultItem]);
            } catch (err: any) {
                console.error(`Error processing ${file.name}:`, err);
                const errorItem = {
                    fileName: file.name,
                    success: false,
                    message: err.message || "Error desconocido al procesar el documento"
                };
                newResults.push(errorItem);
                setResults(prev => [...prev, errorItem]);
            }
        }

        setLoading(false);
        setCurrentFileProcessing("");
    };

    // Limpiar URLs de objetos al desmontar o cambiar resultados
    useEffect(() => {
        return () => {
            results.forEach(r => {
                if (r.previewUrl) URL.revokeObjectURL(r.previewUrl);
            });
        };
    }, [results]);

    const nextResult = () => {
        if (currentResultIndex < results.length - 1) {
            setCurrentResultIndex(prev => prev + 1);
        }
    };

    const prevResult = () => {
        if (currentResultIndex > 0) {
            setCurrentResultIndex(prev => prev - 1);
        }
    };

    const emptyResult = {
        fileName: "-",
        numero_dni: "",
        apellido_paterno: "",
        apellido_materno: "",
        nombres: "",
        sexo: "",
        estado_civil: "",
        fecha_nacimiento: "",
        fecha_emision: "",
        fecha_caducidad: "",
        previewUrl: null
    };

    const currentResult = results.length > 0 ? results[currentResultIndex] : emptyResult;
    const hasResults = results.length > 0;

    return (
        <div className="w-full flex flex-col md:flex-row gap-6 px-6 pt-6 pb-0 items-stretch">
            {/* COLUMNA IZQUIERDA: CARGA DE ARCHIVOS */}
            <div className="w-full md:w-1/3 flex flex-col">
                <div className="bg-austral-gray rounded-3xl shadow-xl p-5 pb-0 flex flex-col flex-1">
                    <h2 className="text-xl font-bold text-austral-blue-dark mb-2 flex items-center gap-2">
                        <Upload className="w-5 h-5" />
                        Subir DNI
                    </h2>
                    <p className="text-xs text-gray-500 mb-4">
                        Sube imágenes de DNI (JPG, PNG) para extraer datos.
                    </p>

                    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4 flex-1">
                        <div className="relative group w-full min-h-[570px] border-2 border-dashed border-austral-blue-navy/30 rounded-xl hover:border-austral-red transition-all duration-300 bg-white hover:bg-gray-50 flex flex-col items-center justify-center p-4 cursor-pointer overflow-hidden">
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleFileChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                disabled={loading}
                            />
                            <div className="bg-austral-blue-navy/10 p-3 rounded-full mb-2 group-hover:scale-110 transition-transform duration-300">
                                <FileImage className="w-6 h-6 text-austral-blue-navy" />
                            </div>
                            <p className="text-gray-600 font-medium text-center text-sm">
                                Arrastra o <span className="text-austral-red underline">haz clic</span>
                            </p>
                        </div>

                        {files.length > 0 && (
                            <div className="space-y-2 max-h-[150px] overflow-y-auto pr-2 custom-scrollbar">
                                <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
                                    Archivos ({files.length})
                                </p>
                                {files.map((file, index) => (
                                    <div key={index} className="flex items-center justify-between bg-white p-2 rounded border border-gray-200 shadow-sm">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <div className="p-1 rounded bg-gray-100 text-gray-500">
                                                <FileImage className="w-3 h-3" />
                                            </div>
                                            <span className="text-xs text-gray-700 truncate max-w-[140px]">
                                                {file.name}
                                            </span>
                                        </div>
                                        {!loading && (
                                            <button
                                                type="button"
                                                onClick={() => removeFile(index)}
                                                className="text-gray-400 hover:text-red-500 p-1 hover:bg-red-50 rounded transition-colors"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {loading && (
                            <div className="w-full bg-white p-3 rounded-lg border border-gray-200 shadow-inner flex items-center gap-2">
                                <Loader2 className="w-4 h-4 animate-spin text-austral-red shrink-0" />
                                <p className="text-xs text-gray-600 truncate">
                                    Procesando <span className="font-medium text-austral-blue-dark">"{currentFileProcessing}"</span>
                                </p>
                            </div>
                        )}

                        {error && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                                <p className="text-xs text-red-700">{error}</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading || files.length === 0}
                            className={`w-full py-3 px-4 rounded-xl font-bold text-white shadow-lg transition-all duration-300 flex items-center justify-center gap-2 mt-auto ${loading || files.length === 0
                                ? "bg-gray-400 cursor-not-allowed opacity-50"
                                : "bg-austral-red hover:bg-red-700 hover:shadow-red-900/20 hover:scale-[1.02] active:scale-[0.98]"
                                }`}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Procesando...
                                </>
                            ) : (
                                <>
                                    <User className="w-4 h-4" />
                                    Extraer Datos
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>

            {/* COLUMNA DERECHA: RESULTADOS (SIEMPRE VISIBLE) */}
            <div className="w-full md:w-2/3 bg-austral-blue-dark rounded-3xl shadow-xl p-6 text-white overflow-hidden flex flex-col relative">
                {/* Header de Resultados con Navegación */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-gray-700 pb-4">
                    <div>
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                            <FileCheck className="w-5 h-5 text-green-400" />
                            Documento Procesado
                        </h3>
                        {hasResults ? (
                            <p className="text-xs text-gray-400 mt-1">
                                Mostrando archivo {currentResultIndex + 1} de {results.length}
                            </p>
                        ) : (
                            <p className="text-xs text-gray-500 mt-1">
                                Esperando procesamiento de archivos...
                            </p>
                        )}
                    </div>

                    {results.length > 1 && (
                        <div className="flex items-center gap-3 bg-austral-blue-navy/50 p-1.5 rounded-lg border border-gray-700/50">
                            <button
                                onClick={prevResult}
                                disabled={currentResultIndex === 0}
                                className={`p-2 rounded-md transition-all ${currentResultIndex === 0
                                    ? "text-gray-600 cursor-not-allowed"
                                    : "text-white hover:bg-austral-blue-navy hover:text-austral-red"
                                    }`}
                                title="Anterior"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <span className="text-sm font-mono text-gray-300 min-w-[60px] text-center">
                                {currentResultIndex + 1} / {results.length}
                            </span>
                            <button
                                onClick={nextResult}
                                disabled={currentResultIndex === results.length - 1}
                                className={`p-2 rounded-md transition-all ${currentResultIndex === results.length - 1
                                    ? "text-gray-600 cursor-not-allowed"
                                    : "text-white hover:bg-austral-blue-navy hover:text-austral-red"
                                    }`}
                                title="Siguiente"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex-1 overflow-hidden custom-scrollbar">
                    {/* Si hay resultados y hubo error en el actual */}
                    {hasResults && !currentResult.success ? (
                        <div className="flex flex-col items-center justify-center h-full text-center p-8 animate-fade-in">
                            <div className="bg-red-900/20 p-6 rounded-full mb-4">
                                <AlertCircle className="w-12 h-12 text-red-500" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Error al procesar archivo</h3>
                            <p className="text-gray-400 mb-4">
                                No se pudo extraer información de <span className="text-white font-medium">{currentResult.fileName}</span>
                            </p>
                            <p className="text-sm text-red-300 bg-red-900/10 p-3 rounded-lg border border-red-900/30 max-w-md">
                                {currentResult.message}
                            </p>
                        </div>
                    ) : (
                        /* Formulario visible (con datos o vacío) */
                        <div className="animate-fade-in space-y-6">
                            <div className="flex items-center gap-4">
                                {currentResult.previewUrl && (
                                    <div className="w-24 h-16 rounded-lg overflow-hidden border border-gray-600 shrink-0">
                                        <img src={currentResult.previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                    </div>
                                )}
                                <div className="flex items-center gap-2 text-sm text-gray-400 bg-austral-blue-navy/30 p-2 rounded-lg border border-gray-800 w-fit">
                                    <FileImage className="w-4 h-4" />
                                    Archivo: <span className="text-white font-medium">{currentResult.fileName}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {/* COLUMNA IZQUIERDA: DATOS PERSONALES */}
                                <div className="space-y-5">
                                    <h4 className="text-base font-semibold text-austral-red mb-3 border-b border-gray-800 pb-2">
                                        Datos Personales
                                    </h4>
                                    <RenderField label="Número de DNI" value={currentResult.numero_dni} icon={Hash} />
                                    <RenderField label="Apellido Paterno" value={currentResult.apellido_paterno} icon={User} />
                                    <RenderField label="Apellido Materno" value={currentResult.apellido_materno} icon={User} />
                                    <RenderField label="Nombres" value={currentResult.nombres} icon={User} />
                                    <div className="grid grid-cols-2 gap-4">
                                        <RenderField label="Sexo" value={currentResult.sexo} icon={User} />
                                        <RenderField label="Estado Civil" value={currentResult.estado_civil} icon={Heart} />
                                    </div>
                                </div>

                                {/* COLUMNA DERECHA: FECHAS */}
                                <div className="space-y-5 border-l border-gray-800 pl-0 lg:pl-8">
                                    <h4 className="text-base font-semibold text-austral-red mb-3 border-b border-gray-800 pb-2">
                                        Fechas Importantes
                                    </h4>

                                    <div className="space-y-4">
                                        <RenderField label="Fecha de Nacimiento" value={currentResult.fecha_nacimiento} icon={Calendar} />
                                        <RenderField label="Fecha de Emisión" value={currentResult.fecha_emision} icon={Calendar} />
                                        <RenderField label="Fecha de Caducidad" value={currentResult.fecha_caducidad} icon={Calendar} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
