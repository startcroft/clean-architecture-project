import { describe, it, expect } from 'vitest';
import { Money } from '@domain/value-objects/money.ts';
import { Result } from '@shared/result.ts';

describe('Money Value Object', () => {
  describe('creation', () => {
    it('should create valid money with positive amount', () => {
      const result = Money.create(100, 'EUR');
      
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.value).toBe(100);
        expect(result.value.currencyCode).toBe('EUR');
      }
    });

    it('should create valid money with zero amount', () => {
      const result = Money.create(0, 'USD');
      
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.value).toBe(0);
        expect(result.value.currencyCode).toBe('USD');
      }
    });

    it('should fail with negative amount', () => {
      const result = Money.create(-100, 'EUR');
      
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.message).toContain('cannot be negative');
      }
    });

    it('should fail with invalid currency code', () => {
      const result = Money.create(100, 'EURO');
      
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.message).toContain('Currency');
      }
    });
  });

  describe('operations', () => {
    it('should add two money values of same currency', () => {
      const money1Result = Money.create(100, 'EUR');
      const money2Result = Money.create(200, 'EUR');
      
      expect(money1Result.ok && money2Result.ok).toBe(true);
      if (money1Result.ok && money2Result.ok) {
        const sumResult = money1Result.value.add(money2Result.value);
        
        expect(sumResult.ok).toBe(true);
        if (sumResult.ok) {
          expect(sumResult.value.value).toBe(300);
          expect(sumResult.value.currencyCode).toBe('EUR');
        }
      }
    });

    it('should fail when adding different currencies', () => {
      const eurResult = Money.create(100, 'EUR');
      const usdResult = Money.create(100, 'USD');
      
      expect(eurResult.ok && usdResult.ok).toBe(true);
      if (eurResult.ok && usdResult.ok) {
        const sumResult = eurResult.value.add(usdResult.value);
        
        expect(sumResult.ok).toBe(false);
        if (!sumResult.ok) {
          expect(sumResult.error.message).toContain('different currencies');
        }
      }
    });

    it('should multiply by a number', () => {
      const moneyResult = Money.create(100, 'EUR');
      
      expect(moneyResult.ok).toBe(true);
      if (moneyResult.ok) {
        const result = moneyResult.value.multiply(3);
        
        expect(result.ok).toBe(true);
        if (result.ok) {
          expect(result.value.value).toBe(300);
          expect(result.value.currencyCode).toBe('EUR');
        }
      }
    });
  });

  describe('equality', () => {
    it('should consider equal money with same amount and currency', () => {
      const money1Result = Money.create(100, 'EUR');
      const money2Result = Money.create(100, 'EUR');
      
      expect(money1Result.ok && money2Result.ok).toBe(true);
      if (money1Result.ok && money2Result.ok) {
        expect(money1Result.value.equals(money2Result.value)).toBe(true);
      }
    });

    it('should consider different money with different amount', () => {
      const money1Result = Money.create(100, 'EUR');
      const money2Result = Money.create(200, 'EUR');
      
      expect(money1Result.ok && money2Result.ok).toBe(true);
      if (money1Result.ok && money2Result.ok) {
        expect(money1Result.value.equals(money2Result.value)).toBe(false);
      }
    });

    it('should consider different money with different currency', () => {
      const money1Result = Money.create(100, 'EUR');
      const money2Result = Money.create(100, 'USD');
      
      expect(money1Result.ok && money2Result.ok).toBe(true);
      if (money1Result.ok && money2Result.ok) {
        expect(money1Result.value.equals(money2Result.value)).toBe(false);
      }
    });
  });
});