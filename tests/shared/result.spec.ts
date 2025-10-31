import { Result, ok, fail } from '../../src/shared/result.ts';

describe('Result', () => {
  describe('ok', () => {
    it('should create a successful result', () => {
      const result = ok(42);
      
      expect(result.ok).toBe(true);
      expect(result.value).toBe(42);
      expect(result.error).toBeUndefined();
    });
  });

  describe('fail', () => {
    it('should create a failure result', () => {
      const error = new Error('Something went wrong');
      const result = fail(error);
      
      expect(result.ok).toBe(false);
      expect(result.value).toBeUndefined();
      expect(result.error).toBe(error);
    });
  });

  describe('Result helpers', () => {
    it('should correctly identify success results', () => {
      const success = ok(42);
      const failure = fail(new Error('error'));

      expect(Result.isSuccess(success)).toBe(true);
      expect(Result.isSuccess(failure)).toBe(false);
    });

    it('should correctly identify failure results', () => {
      const success = ok(42);
      const failure = fail(new Error('error'));

      expect(Result.isFailure(success)).toBe(false);
      expect(Result.isFailure(failure)).toBe(true);
    });

    it('should provide type guard capabilities', () => {
      const result = ok(42);
      
      if (Result.isSuccess(result)) {
        // TypeScript should know result.value is number
        expect(typeof result.value).toBe('number');
      } else {
        // This branch should never execute
        fail('Should not reach here');
      }
    });
  });
});