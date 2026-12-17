import { apiRequest } from './client';

export function listEntriesRequest({ q = '', status = '', tag = '', page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (status) params.set('status', status);
  if (tag) params.set('tag', tag);
  params.set('page', String(page));
  params.set('limit', String(limit));

  return apiRequest(`/entries?${params.toString()}`);
}

export function getEntryRequest(id) {
  return apiRequest(`/entries/${id}`);
}

export function createEntryRequest(payload) {
  return apiRequest('/entries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateEntryRequest(id, payload) {
  return apiRequest(`/entries/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteEntryRequest(id) {
  return apiRequest(`/entries/${id}`, {
    method: 'DELETE',
  });
}
