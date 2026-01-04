"use client";

import Link from "next/link";
import { FileText, Receipt, User, Shield, Activity, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";

export default function Home() {
  const [healthStatus, setHealthStatus] = useState<'loading' | 'ok' | 'error'>('loading');
  const userName = "Usuario"; // Placeholder, podría venir de un contexto o prop

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch('http://localhost:8001/health');
        if (res.ok) {
          setHealthStatus('ok');
        } else {
          setHealthStatus('error');
        }
      } catch (error) {
        setHealthStatus('error');
      }
    };

    // Pequeño delay para que no sea instantáneo y se aprecie la carga si es muy rápido
    setTimeout(checkHealth, 1000);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
      {/* Sección Superior: Saludo Dinámico y Status */}
      <div className="container mx-auto px-4 py-16 text-center flex flex-col items-center gap-6">

        {/* Saludo Animado */}
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-black dark:text-white flex flex-wrap justify-center gap-2">
            <div className="flex">
              {"Hola,".split("").map((char, i) => (
                <span
                  key={i}
                  className="opacity-0 animate-fade-in"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  {char === " " ? "\u00A0" : char}
                </span>
              ))}
            </div>
            <span
              className="opacity-0 animate-fade-in text-austral-red"
              style={{ animationDelay: '800ms' }}
            >
              {userName}
            </span>
          </h1>

          <p
            className="text-xl text-zinc-600 dark:text-zinc-400 opacity-0 animate-fade-in"
            style={{ animationDelay: '1500ms' }}
          >
            ¿Qué vamos a procesar hoy?
          </p>
        </div>

        {/* Health Check Indicator */}
        <div
          className="opacity-0 animate-fade-in mt-4"
          style={{ animationDelay: '2000ms' }}
        >
          {healthStatus === 'loading' && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 border border-gray-200 text-gray-500 text-sm font-medium animate-pulse">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Verificando sistema...</span>
            </div>
          )}

          {healthStatus === 'ok' && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 border border-green-200 text-green-700 text-sm font-medium shadow-sm transition-all hover:shadow-md cursor-default">
              <div className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </div>
              <span>Sistema Operativo</span>
            </div>
          )}

          {healthStatus === 'error' && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-50 border border-red-200 text-red-700 text-sm font-medium shadow-sm">
              <XCircle className="w-4 h-4" />
              <span>Sistema Inaccesible</span>
            </div>
          )}
        </div>

      </div>

      {/* Sección Full Width: austral-blue-dark */}
      <section className="w-full bg-austral-blue-dark py-16">
        {/* Usamos w-full y justify-evenly para espaciado igualitario */}
        <div className="w-full px-4 flex flex-col md:flex-row justify-evenly gap-8 items-center">

          {/* Botón 1: Pólizas */}
          <Link
            href="/agente-polizas"
            className="flex flex-col items-center justify-center p-8 rounded-xl transition-all duration-300 group
                           bg-austral-blue-navy hover:bg-austral-blue-navy/80
                           border-2 border-white
                           shadow-lg hover:scale-105
                           w-full max-w-sm" // max-w-sm para que no se estiren demasiado
          >
            <div className="mb-6">
              <Shield className="w-20 h-20 text-austral-red" strokeWidth={2} />
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-2xl font-bold text-white group-hover:text-gray-200 transition-colors text-center">
                Analizador de Pólizas
              </span>
              <span className="text-base text-gray-300 text-center">
                Extracción de datos de seguros
              </span>
            </div>
          </Link>

          {/* Botón 2: Facturas */}
          <Link
            href="/agente-facturas"
            className="flex flex-col items-center justify-center p-8 rounded-xl transition-all duration-300 group
                           bg-austral-blue-navy hover:bg-austral-blue-navy/80
                           border-2 border-white
                           shadow-lg hover:scale-105
                           w-full max-w-sm"
          >
            <div className="mb-6">
              <Receipt className="w-20 h-20 text-austral-red" strokeWidth={2} />
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-2xl font-bold text-white group-hover:text-gray-200 transition-colors text-center">
                Analizador de Facturas
              </span>
              <span className="text-base text-gray-300 text-center">
                Extracción de datos de facturas
              </span>
            </div>
          </Link>

          {/* Botón 3: Documentos de Identidad */}
          <Link
            href="/agente-dni"
            className="flex flex-col items-center justify-center p-8 rounded-xl transition-all duration-300 group
                           bg-austral-blue-navy hover:bg-austral-blue-navy/80
                           border-2 border-white
                           shadow-lg hover:scale-105
                           w-full max-w-sm"
          >
            <div className="mb-6">
              <User className="w-20 h-20 text-austral-red" strokeWidth={2} />
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-2xl font-bold text-white group-hover:text-gray-200 transition-colors text-center">
                Analizador de Documentos de Identidad
              </span>
              <span className="text-base text-gray-300 text-center">
                Extrae datos de DNI y Pasaportes automáticamente.
              </span>
            </div>
          </Link>

        </div>
      </section>
    </div>
  );
}
