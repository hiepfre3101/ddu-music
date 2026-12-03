import { httpClient } from './httpClient';

// FR-N1-01
export function register({ email, password, displayName }) {
  return httpClient.post('/auth/register', { email, password, displayName });
}

// FR-N1-02
export function login({ email, password }) {
  return httpClient.post('/auth/login', { email, password });
}

export function getMe() {
  return httpClient.get('/auth/me');
}
