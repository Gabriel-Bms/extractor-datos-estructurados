import uvicorn
import shutil
import os
import traceback
from fastapi import FastAPI, UploadFile, File, HTTPException
from pathlib import Path
from pipeline import InsurancePDFPipeline, InvoicePipeline, IdentityDocumentPipeline
from dotenv import load_dotenv

# Cargar variables de entorno
load_dotenv()

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Microservicio de Extracción de Seguros")

# Configuración de CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],  # Permitir el frontend de Next.js
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Directorio temporal
TEMP_DIR = Path("temp_uploads")
TEMP_DIR.mkdir(exist_ok=True)

# === 1. Endpoint de Salud (Microservicio "Good Practice") ===
@app.get("/health")
def health_check():
    return {"status": "ok"}

# === 2. Endpoint Principal (Tu Lógica) ===
@app.post("/extract/insurance")
async def extract_data(file: UploadFile = File(...)):
    file_location = TEMP_DIR / file.filename
    try:
        # Guardar archivo
        with open(file_location, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Ejecutar Pipeline
        pipeline = InsurancePDFPipeline()
        result = await pipeline.process(
            file_path=str(file_location),
            filename=file.filename
        )
        
        return result

    except Exception as e:
        # Log del error en la consola del microservicio
        print(f"Error crítico procesando {file.filename}: {e}")
        traceback.print_exc()
        # Devolver error 500 a NestJS para que sepa que falló
        raise HTTPException(status_code=500, detail=f"Error interno del modelo: {str(e)}")
        
    finally:
        # Limpieza siempre
        if file_location.exists():
            os.remove(file_location)

@app.post("/extract/invoice")
async def extract_invoice(file: UploadFile = File(...)):
    file_location = TEMP_DIR / file.filename
    try:
        # Guardar archivo (Reutilizamos la lógica, el archivo físico es el mismo)
        with open(file_location, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Ejecutar Pipeline de Facturas
        # Aquí es donde cambiamos la clase que instanciamos
        pipeline = InvoicePipeline() 
        
        result = await pipeline.process(
            file_path=str(file_location),
            filename=file.filename
        )
        
        return result

    except Exception as e:
        print(f"[Invoice] Error crítico procesando {file.filename}: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error interno del modelo (Facturas): {str(e)}")
        
    finally:
        # Limpieza
        if file_location.exists():
            os.remove(file_location)

@app.post("/extract/identity")
async def extract_identity(file: UploadFile = File(...)):
    file_location = TEMP_DIR / file.filename
    try:
        # Guardar archivo (imagen)
        with open(file_location, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Ejecutar Pipeline de Identidad
        pipeline = IdentityDocumentPipeline() 
        
        result = await pipeline.process(
            file_path=str(file_location),
            filename=file.filename
        )
        
        return result

    except Exception as e:
        print(f"[Identity] Error crítico procesando {file.filename}: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error interno del modelo (Identidad): {str(e)}")
        
    finally:
        # Limpieza
        if file_location.exists():
            os.remove(file_location)

if __name__ == "__main__":
    # En producción, usualmente el host es 0.0.0.0 para que Docker lo exponga
    uvicorn.run(app, host="0.0.0.0", port=8001)
