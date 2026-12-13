import 'dotenv/config';
import app from './app.js';
import { AppDataSource } from './config/data-source.js';
const PORT = process.env.APP_PORT || 8888;

async function bootstrap() {
  try {
    // 1. Primero conectamos a la base de datos
    await AppDataSource.initialize();
    console.log('Base de datos conectada correctamente');

    // 2. Solo si la BD conectó, levantamos el servidor HTTP
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Error al iniciar la aplicación:', error);
    process.exit(1); // Detiene el proceso si no hay base de datos
  }
}

bootstrap();
