export * from './value-object';

// La API key viene de una variable de entorno: nunca se escribe en el código.
// Además se envía en una cabecera, no en la URL, para que no quede en logs.
// La función ya no se ejecuta al importar el paquete.
export async function fetchData(
  apiKey: string | undefined = process.env.API_KEY
): Promise<unknown> {
  if (!apiKey) {
    throw new Error('API_KEY no está configurada');
  }

  const response = await fetch('https://api.example.com/data', {
    headers: { Authorization: `Bearer ${apiKey}` },
  });

  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status}`);
  }

  return response.json();
}
