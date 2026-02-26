import { nanoid } from 'nanoid';

/**
 * Generate a unique ID using nanoid
 */
export function createId(): string {
  return nanoid();
}
