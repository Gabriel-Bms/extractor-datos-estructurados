export interface ExtractionResult {
    // Define the expected shape of the result here based on your pipeline output
    // For now using any to be flexible, but better to type it strictly later
    [key: string]: any;
}

const API_URL = "http://localhost:8001";

export const AgentePolizaService = {
    async extractInsuranceData(file: File): Promise<ExtractionResult> {
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch(`${API_URL}/extract/insurance`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error(`Error extracting data: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Extraction failed:', error);
            throw error;
        }
    },

    async extractInvoiceData(file: File): Promise<any> {
        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch(`${API_URL}/extract/invoice`, {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || "Error al procesar la factura");
            }

            return await response.json();
        } catch (error) {
            console.error("Error en extractInvoiceData:", error);
            throw error;
        }
    },

    async extractIdentityData(file: File): Promise<any> {
        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch(`${API_URL}/extract/identity`, {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || "Error al procesar el documento de identidad");
            }

            return await response.json();
        } catch (error) {
            console.error("Error en extractIdentityData:", error);
            throw error;
        }
    }
};
