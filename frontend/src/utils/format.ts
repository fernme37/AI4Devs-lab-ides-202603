import { User } from '../types/ats';

/**
 * Displays a readable user label from the authenticated profile.
 */
export function userDisplayName(user: User | null): string {
  if (!user) {
    return 'Unknown user';
  }
  return user.name?.trim() || user.email;
}

/**
 * Converts API date strings into date-input friendly values.
 */
export function toDateInputValue(value: string | null): string {
  if (!value) {
    return '';
  }
  return value.slice(0, 10);
}
