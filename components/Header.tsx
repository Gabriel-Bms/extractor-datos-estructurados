import Image from "next/image";
import Link from "next/link";

export const Header = () => {
    return (
        <header className="w-full bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
            <div className="container mx-auto px-4 h-40 flex items-center">
                {/* 
                    CONFIGURACIÓN DE POSICIÓN DEL LOGO:
                    ...
                */}
                <Link href="/" className="flex items-center">
                    <div className="relative h-72 w-80">
                        <Image
                            src="/logoAustralMain.png"
                            alt="Logo Austral"
                            fill
                            className="object-contain object-left" // object-left asegura que se alinee a la izquierda dentro de su contenedor
                            priority
                        />
                    </div>
                </Link>
            </div>
        </header>
    );
};
