import { createApp } from './src/infraestructure/http/app.ts';
import { Result, ok } from './src/shared/result.ts';
import { AppError } from './src/application/dto/errors.ts';

// Implementación simple de EventBus para desarrollo
const developmentEventBus = {
  publish: async (events: ReadonlyArray<any>): Promise<Result<void, AppError>> => {
    console.log('Events published:', events);
    return ok(undefined);
  }
};

const PORT = process.env.PORT || 3000;

async function bootstrap() {
  try {
    const app = createApp(developmentEventBus);

    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
      console.log('Available endpoints:');
      console.log(`  POST http://localhost:${PORT}/api/orders`);
      console.log(`  POST http://localhost:${PORT}/api/orders/:orderId/items`);
    });

    // Manejo de señales para apagado graceful
    process.on('SIGTERM', () => {
      console.log('SIGTERM received. Shutting down gracefully...');
      process.exit(0);
    });

    process.on('SIGINT', () => {
      console.log('SIGINT received. Shutting down gracefully...');
      process.exit(0);
    });

  } catch (error) {
    console.error('Error starting the server:', error);
    process.exit(1);
  }
}

// Iniciar la aplicación
bootstrap().catch(console.error);
