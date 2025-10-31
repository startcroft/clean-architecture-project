import { Result, ok, fail } from '../../shared/result.ts';
import { PricingService } from '../../application/ports/ports.ts';
import { AppError, ValidationError } from '../../application/dto/errors.ts';

interface StaticPrice {
  price: number;
  currency: string;
}

const DEFAULT_PRICES = new Map<string, StaticPrice>([
  ['LAPTOP-001', { price: 999.99, currency: 'EUR' }],
  ['PHONE-001', { price: 599.99, currency: 'EUR' }],
  ['TABLET-001', { price: 299.99, currency: 'EUR' }],
  ['WATCH-001', { price: 199.99, currency: 'EUR' }],
  ['HEADPHONES-001', { price: 89.99, currency: 'EUR' }],
  // Algunos productos en USD para probar múltiples monedas
  ['LAPTOP-002', { price: 1299.99, currency: 'USD' }],
  ['PHONE-002', { price: 699.99, currency: 'USD' }],
  // Productos económicos para probar rangos de precios diferentes
  ['CASE-001', { price: 19.99, currency: 'EUR' }],
  ['CHARGER-001', { price: 29.99, currency: 'EUR' }],
  // Productos premium para probar precios altos
  ['LAPTOP-PREMIUM', { price: 2499.99, currency: 'EUR' }],
  ['PHONE-PREMIUM', { price: 1299.99, currency: 'EUR' }]
]);

export class StaticPricingService implements PricingService {
  private readonly staticPrices: Map<string, StaticPrice>;

  constructor(
    prices: Map<string, StaticPrice> = DEFAULT_PRICES,
    private readonly defaultCurrency: string = 'EUR'
  ) {
    this.staticPrices = new Map(prices);
  }

  async calculatePrice(
    productId: string,
    quantity: number
  ): Promise<Result<{ price: number; currency: string }, AppError>> {
    try {
      if (quantity <= 0) {
        return fail(
          new ValidationError('Quantity must be greater than 0')
        );
      }

      const staticPrice = this.staticPrices.get(productId);
      
      if (!staticPrice) {
        // Si no hay precio estático, generamos uno aleatorio para testing
        return ok({
          price: Math.round(Math.random() * 100) / 100, // Dos decimales
          currency: this.defaultCurrency
        });
      }

      return ok({
        price: staticPrice.price,
        currency: staticPrice.currency
      });
    } catch (err: any) {
      return fail(new ValidationError('Error calculating price', err));
    }
  }

  // Helper para configurar precios estáticos
  setPrice(productId: string, price: number, currency: string = this.defaultCurrency): void {
    this.staticPrices.set(productId, { price, currency });
  }

  // Helper para limpiar todos los precios y volver a los por defecto
  resetToDefault(): void {
    this.staticPrices.clear();
    DEFAULT_PRICES.forEach((value, key) => {
      this.staticPrices.set(key, { ...value });
    });
  }

  // Helper para limpiar todos los precios
  clearPrices(): void {
    this.staticPrices.clear();
  }

  // Helper para obtener todos los productos disponibles
  getAvailableProducts(): string[] {
    return Array.from(this.staticPrices.keys());
  }

  // Helper para obtener el precio de un producto
  getPrice(productId: string): StaticPrice | undefined {
    return this.staticPrices.get(productId);
  }
}