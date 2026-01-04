"use client";

import { useState } from "react";
import { AgentePolizaService } from "@/lib/api";
import { Upload, FileText, Loader2, Shield, Users, Calendar, DollarSign, Building, FileCheck, Receipt, Copy, Check, ShoppingCart, Hash, ChevronLeft, ChevronRight, AlertCircle, X } from "lucide-react";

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

export const FacturasForm = () => {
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
                const data = await AgentePolizaService.extractInvoiceData(file);
                const resultItem = { ...data, fileName: file.name, success: true };
                newResults.push(resultItem);
                setResults(prev => [...prev, resultItem]);
            } catch (err: any) {
                console.error(`Error processing ${file.name}:`, err);
                const errorItem = {
                    fileName: file.name,
                    success: false,
                    message: err.message || "Error desconocido al procesar el archivo"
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
        razon_social_emisor: "",
        ruc_emisor: "",
        razon_social_cliente: "",
        ruc_cliente: "",
        numero_factura: "",
        fecha_emision: "",
        moneda: "",
        sub_total_ventas: "",
        igv: "",
        importe_total: "",
        detalle_items: []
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
                        Cargar Facturas
                    </h2>
                    <p className="text-xs text-gray-500 mb-4">
                        Sube tus facturas en PDF aquí.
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
                                    <Receipt className="w-4 h-4" />
                                    Procesar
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
                            Resultados de Extracción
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
                        <div className="animate-fade-in">
                            <div className="flex items-center gap-2 mb-6 text-sm text-gray-400 bg-austral-blue-navy/30 p-2 rounded-lg border border-gray-800 w-fit">
                                <FileText className="w-4 h-4" />
                                Archivo: <span className="text-white font-medium">{currentResult.fileName}</span>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* COLUMNA IZQUIERDA: EMISOR Y CLIENTE */}
                                <div className="space-y-4">
                                    <h4 className="text-base font-semibold text-austral-red mb-3 border-b border-gray-800 pb-2">
                                        Datos del Emisor
                                    </h4>
                                    <RenderField label="Razón Social Emisor" value={currentResult.razon_social_emisor} icon={Building} />
                                    <RenderField label="RUC Emisor" value={currentResult.ruc_emisor} icon={Hash} />

                                    <h4 className="text-base font-semibold text-austral-red mb-3 border-b border-gray-800 pb-2 mt-6">
                                        Datos del Cliente
                                    </h4>
                                    <RenderField label="Razón Social Cliente" value={currentResult.razon_social_cliente} icon={Users} />
                                    <RenderField label="RUC Cliente" value={currentResult.ruc_cliente} icon={Hash} />
                                </div>

                                {/* COLUMNA DERECHA: DETALLES Y MONTOS */}
                                <div className="space-y-4 border-l border-gray-800 pl-0 lg:pl-6">
                                    <h4 className="text-base font-semibold text-austral-red mb-3 border-b border-gray-800 pb-2">
                                        Detalles de Factura
                                    </h4>

                                    <div className="mb-3">
                                        <RenderField label="N° Factura" value={currentResult.numero_factura} icon={FileText} />
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <RenderField label="Fecha Emisión" value={currentResult.fecha_emision} icon={Calendar} />
                                        <RenderField label="Moneda" value={currentResult.moneda} icon={DollarSign} />
                                    </div>

                                    <div className="space-y-3 mt-4 p-4 bg-austral-blue-navy/30 rounded-xl border border-austral-blue-navy">
                                        <RenderField label="Sub Total" value={currentResult.sub_total_ventas} icon={DollarSign} />
                                        <RenderField label="IGV" value={currentResult.igv} icon={DollarSign} />
                                        <div className="pt-2 border-t border-gray-700">
                                            <RenderField label="Importe Total" value={currentResult.importe_total} icon={DollarSign} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* TABLA DE ITEMS */}
                            <div className="mt-8">
                                <h4 className="text-base font-semibold text-austral-red mb-4 border-b border-gray-800 pb-2 flex items-center gap-2">
                                    <ShoppingCart className="w-5 h-5" />
                                    Items de la Factura
                                </h4>
                                <div className="relative overflow-x-auto rounded-lg border border-gray-700 min-h-[100px]">
                                    <table className="w-full text-sm text-left text-gray-300">
                                        <thead className="text-xs text-gray-400 uppercase bg-austral-blue-navy">
                                            <tr>
                                                <th scope="col" className="px-3 py-3">Cant.</th>
                                                <th scope="col" className="px-3 py-3">Unidad</th>
                                                <th scope="col" className="px-3 py-3">Descripción</th>
                                                <th scope="col" className="px-3 py-3 text-right">V. Unitario</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {currentResult.detalle_items && Array.isArray(currentResult.detalle_items) && currentResult.detalle_items.length > 0 ? (
                                                currentResult.detalle_items.map((item: any, index: number) => (
                                                    <tr key={index} className="bg-austral-blue-dark border-b border-gray-800 hover:bg-austral-blue-navy/30">
                                                        <td className="px-3 py-2">{item.cantidad}</td>
                                                        <td className="px-3 py-2">{item.unidad_medida}</td>
                                                        <td className="px-3 py-2 font-medium text-white">{item.descripcion}</td>
                                                        <td className="px-3 py-2 text-right">{item.valor_unitario}</td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500 italic">
                                                        {hasResults ? "No se encontraron items" : "Los items extraídos aparecerán aquí"}
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
