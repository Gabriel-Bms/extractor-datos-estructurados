"use client";

import { useState, useEffect } from "react";
import { AgentePolizaService } from "@/lib/api";
import { Upload, FileText, Loader2, Shield, Users, Calendar, DollarSign, Building, FileCheck, Car, Copy, Check, ChevronLeft, ChevronRight, AlertCircle, X, ChevronDown } from "lucide-react";

const RenderField = ({ label, value, icon: Icon }: { label: string, value: string | number | null, icon?: any }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        if (value) {
            await navigator.clipboard.writeText(value.toString());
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
                value={value?.toString() || ""}
                className="bg-austral-blue-navy/50 border border-austral-blue-navy text-white text-sm rounded-lg focus:ring-austral-red focus:border-austral-red block w-full p-2.5"
            />
        </div>
    );
};

export const PolizasForm = () => {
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

    // Estado para el selector de tipo de seguro
    const [selectedInsuranceType, setSelectedInsuranceType] = useState<string>("SALUD");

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
                const data = await AgentePolizaService.extractInsuranceData(file);
                const resultItem = { ...data, fileName: file.name, success: true };
                newResults.push(resultItem);
                setResults(prev => [...prev, resultItem]);
            } catch (err: any) {
                console.error(`Error processing ${file.name}:`, err);
                const errorItem = {
                    fileName: file.name,
                    success: false,
                    message: err.message || "Error desconocido al procesar la póliza"
                };
                newResults.push(errorItem);
                setResults(prev => [...prev, errorItem]);
            }
        }

        setLoading(false);
        setCurrentFileProcessing("");
    };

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
        compania_aseguradora: "",
        tipo_seguro: "",
        numero_poliza: "",
        asegurado_nombre: "",
        documento_asegurado: "",
        fecha_inicio: "",
        fecha_fin: "",
        precio: "",
        suma_asegurada: "",
        numero_asegurados: "",
        lista_asegurados: [],
        vehiculo_marca_modelo: "",
        vehiculo_placa: "",
        vehiculo_ano: "",
        vehiculo_uso: "",
        tasa: "",
        cobertura_sctr: "",
        planilla_total: ""
    };

    const currentResult = results.length > 0 ? results[currentResultIndex] : emptyResult;
    const hasResults = results.length > 0;

    // Actualizar el tipo de seguro seleccionado cuando cambian los resultados
    useEffect(() => {
        if (currentResult.tipo_seguro) {
            const type = currentResult.tipo_seguro.toUpperCase();
            if (type.includes("SALUD")) setSelectedInsuranceType("SALUD");
            else if (type.includes("VEHICULAR") || type.includes("VEHICULOS")) setSelectedInsuranceType("VEHICULAR");
            else if (type.includes("VIDA LEY")) setSelectedInsuranceType("VIDA LEY");
            else if (type.includes("SCTR") || type.includes("TRABAJO DE RIESGO")) setSelectedInsuranceType("SCTR");
        }
    }, [currentResult]);

    return (
        <div className="w-full flex flex-col md:flex-row gap-6 px-6 pt-6 pb-0 items-stretch">
            {/* COLUMNA 1 (IZQUIERDA): CARGA DE ARCHIVOS */}
            <div className="w-full md:w-1/3 flex flex-col">
                <div className="bg-austral-gray rounded-3xl shadow-xl p-5 pb-0 flex flex-col flex-1">
                    <h2 className="text-xl font-bold text-austral-blue-dark mb-2 flex items-center gap-2">
                        <Upload className="w-5 h-5" />
                        Subir Pólizas
                    </h2>
                    <p className="text-xs text-gray-500 mb-4">
                        Sube tus pólizas en formato PDF para extraer información.
                    </p>

                    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4 flex-1">
                        <div className="relative group w-full min-h-[570px] border-2 border-dashed border-austral-blue-navy/30 rounded-xl hover:border-austral-red transition-all duration-300 bg-white hover:bg-gray-50 flex flex-col items-center justify-center p-4 cursor-pointer overflow-hidden">
                            <input
                                type="file"
                                accept=".pdf"
                                multiple
                                onChange={handleFileChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                disabled={loading}
                            />
                            <div className="bg-austral-blue-navy/10 p-3 rounded-full mb-2 group-hover:scale-110 transition-transform duration-300">
                                <FileText className="w-6 h-6 text-austral-blue-navy" />
                            </div>
                            <p className="text-gray-600 font-medium text-center text-sm">
                                Arrastra tus archivos aquí o <span className="text-austral-red underline">haz clic</span>
                            </p>
                            <p className="text-xs text-gray-400 mt-2">
                                Soporta múltiples archivos PDF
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
                                                <FileText className="w-3 h-3" />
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
                                    <Shield className="w-4 h-4" />
                                    Extraer Información
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>

            {/* COLUMNA 2 (DERECHA): FORMULARIOS DIVIDIDOS */}
            <div className="w-full md:w-2/3 flex flex-col gap-6">

                {/* FILA SUPERIOR: DATOS GENERALES */}
                <div className="bg-austral-blue-dark rounded-3xl shadow-xl p-6 text-white flex flex-col relative shrink-0">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 border-b border-gray-700 pb-2">
                        <div>
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <FileCheck className="w-5 h-5 text-green-400" />
                                Datos Generales
                            </h3>
                            {hasResults ? (
                                <p className="text-xs text-gray-400 mt-1">
                                    Archivo: <span className="text-white font-medium">{currentResult.fileName}</span> ({currentResultIndex + 1}/{results.length})
                                </p>
                            ) : (
                                <p className="text-xs text-gray-500 mt-1">
                                    Esperando procesamiento...
                                </p>
                            )}
                        </div>

                        {results.length > 1 && (
                            <div className="flex items-center gap-2 bg-austral-blue-navy/50 p-1 rounded-lg border border-gray-700/50">
                                <button
                                    onClick={prevResult}
                                    disabled={currentResultIndex === 0}
                                    className={`p-1.5 rounded-md transition-all ${currentResultIndex === 0
                                        ? "text-gray-600 cursor-not-allowed"
                                        : "text-white hover:bg-austral-blue-navy hover:text-austral-red"
                                        }`}
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <span className="text-xs font-mono text-gray-300 min-w-[40px] text-center">
                                    {currentResultIndex + 1}/{results.length}
                                </span>
                                <button
                                    onClick={nextResult}
                                    disabled={currentResultIndex === results.length - 1}
                                    className={`p-1.5 rounded-md transition-all ${currentResultIndex === results.length - 1
                                        ? "text-gray-600 cursor-not-allowed"
                                        : "text-white hover:bg-austral-blue-navy hover:text-austral-red"
                                        }`}
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <RenderField label="Compañía Aseguradora" value={currentResult.compania_aseguradora} icon={Building} />
                        <RenderField label="Tipo de Seguro" value={currentResult.tipo_seguro} icon={Shield} />
                        <RenderField label="Número de Póliza" value={currentResult.numero_poliza} icon={FileText} />
                        <RenderField label="Contratante / Asegurado" value={currentResult.asegurado_nombre} icon={Users} />
                        <RenderField label="Documento (RUC/DNI)" value={currentResult.documento_asegurado} icon={FileText} />
                        <RenderField label="Precio (Prima)" value={currentResult.precio} icon={DollarSign} />
                        <RenderField label="Fecha Inicio" value={currentResult.fecha_inicio} icon={Calendar} />
                        <RenderField label="Fecha Fin" value={currentResult.fecha_fin} icon={Calendar} />
                    </div>
                </div>

                {/* FILA INFERIOR: DATOS ESPECÍFICOS */}
                <div className="bg-austral-blue-dark rounded-3xl shadow-xl p-6 text-white flex flex-col relative shrink-0 overflow-hidden">
                    <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Shield className="w-5 h-5 text-austral-red" />
                            Datos Específicos
                        </h3>

                        {/* SELECTOR DE TIPO DE SEGURO */}
                        <div className="relative">
                            <select
                                value={selectedInsuranceType}
                                onChange={(e) => setSelectedInsuranceType(e.target.value)}
                                className="appearance-none bg-austral-blue-navy text-white text-xs font-medium px-4 py-2 pr-8 rounded-lg border border-gray-600 focus:outline-none focus:border-austral-red cursor-pointer hover:bg-austral-blue-navy/80 transition-colors"
                            >
                                <option value="SALUD">SALUD</option>
                                <option value="VEHICULAR">VEHICULAR</option>
                                <option value="VIDA LEY">VIDA LEY</option>
                                <option value="SCTR">SCTR</option>
                            </select>
                            <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>

                    <div className="w-full pr-2">
                        {/* CONTENIDO DINÁMICO SEGÚN TIPO SELECCIONADO */}

                        {selectedInsuranceType === "SALUD" && (
                            <div className="space-y-4 animate-fade-in">
                                <div className="grid grid-cols-2 gap-4">
                                    <RenderField label="Suma Asegurada" value={currentResult.suma_asegurada} icon={DollarSign} />
                                    <RenderField label="N° Asegurados" value={currentResult.numero_asegurados} icon={Users} />
                                </div>

                                <div className="mt-2">
                                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 block">
                                        Lista de Asegurados
                                    </label>
                                    <div className="relative overflow-x-auto rounded-lg border border-gray-700 min-h-[100px]">
                                        <table className="w-full text-xs text-left text-gray-300">
                                            <thead className="text-xs text-gray-400 uppercase bg-austral-blue-navy sticky top-0">
                                                <tr>
                                                    <th className="px-3 py-2">Nombre</th>
                                                    <th className="px-3 py-2">DNI</th>
                                                    <th className="px-3 py-2">Parentesco</th>
                                                    <th className="px-3 py-2">Edad</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {currentResult.lista_asegurados && Array.isArray(currentResult.lista_asegurados) && currentResult.lista_asegurados.length > 0 ? (
                                                    currentResult.lista_asegurados.map((asegurado: any, index: number) => (
                                                        <tr key={index} className="bg-austral-blue-dark border-b border-gray-800 hover:bg-austral-blue-navy/30">
                                                            <td className="px-3 py-2 font-medium text-white">{asegurado.nombre_completo}</td>
                                                            <td className="px-3 py-2">{asegurado.dni}</td>
                                                            <td className="px-3 py-2">{asegurado.parentesco}</td>
                                                            <td className="px-3 py-2">{asegurado.edad}</td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan={4} className="px-6 py-8 text-center text-gray-500 italic">
                                                            {hasResults ? "No se encontraron asegurados" : "Los asegurados aparecerán aquí"}
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}

                        {selectedInsuranceType === "VEHICULAR" && (
                            <div className="space-y-4 animate-fade-in">
                                <RenderField label="Marca / Modelo" value={currentResult.vehiculo_marca_modelo} icon={Car} />
                                <div className="grid grid-cols-2 gap-4">
                                    <RenderField label="Placa" value={currentResult.vehiculo_placa} icon={FileText} />
                                    <RenderField label="Año" value={currentResult.vehiculo_ano} icon={Calendar} />
                                </div>
                                <RenderField label="Uso" value={currentResult.vehiculo_uso} icon={FileCheck} />
                            </div>
                        )}

                        {selectedInsuranceType === "VIDA LEY" && (
                            <div className="space-y-4 animate-fade-in">
                                <RenderField label="Suma Asegurada / Planilla" value={currentResult.suma_asegurada} icon={DollarSign} />
                                <div className="grid grid-cols-2 gap-4">
                                    <RenderField label="N° Asegurados" value={currentResult.numero_asegurados} icon={Users} />
                                    <RenderField label="Tasa" value={currentResult.tasa ? `${currentResult.tasa}%` : null} icon={FileCheck} />
                                </div>
                            </div>
                        )}

                        {selectedInsuranceType === "SCTR" && (
                            <div className="space-y-4 animate-fade-in">
                                <RenderField label="Cobertura" value={currentResult.cobertura_sctr} icon={Shield} />
                                <RenderField label="Planilla Total" value={currentResult.planilla_total} icon={DollarSign} />
                                <div className="grid grid-cols-2 gap-4">
                                    <RenderField label="N° Asegurados" value={currentResult.numero_asegurados} icon={Users} />
                                    <RenderField label="Tasa" value={currentResult.tasa ? `${currentResult.tasa}%` : null} icon={FileCheck} />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};