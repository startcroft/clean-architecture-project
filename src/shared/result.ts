export type Result<T, E = Error> = Success<T, E> | Failure<T, E>;

export interface Success<T, E> {
  readonly ok: true;
  readonly value: T;
  readonly error?: never;
}

export interface Failure<T, E> {
  readonly ok: false;
  readonly value?: never;
  readonly error: E;
}

/**
 * Creates a successful Result containing the given value
 * @param value The success value to wrap
 */
export function ok<T, E = Error>(value: T): Success<T, E> {
  return { ok: true, value };
}

/**
 * Creates a failure Result containing the given error
 * @param error The error value to wrap
 */
export function fail<T, E = Error>(error: E): Failure<T, E> {
  return { ok: false, error };
}

/**
 * Helper methods for working with Results
 */
export const Result = {
  ok,
  fail,
  /**
   * Checks if the result is successful
   */
  isSuccess<T, E>(result: Result<T, E>): result is Success<T, E> {
    return result.ok;
  },
  /**
   * Checks if the result is a failure
   */
  isFailure<T, E>(result: Result<T, E>): result is Failure<T, E> {
    return !result.ok;
  }
} as const;