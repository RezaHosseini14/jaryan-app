import type { Request } from 'express';

const BINARY_ROUTE_PATTERN = /^\/api\/v1\/media\/[^/]+\/content\/?$/;
const ENCRYPTION_STATUS_ROUTE_PATTERN = /^\/api\/v1\/settings\/encryption\/?$/;

function shouldSkipByPath(requestPath: string): boolean {
  return (
    BINARY_ROUTE_PATTERN.test(requestPath) || ENCRYPTION_STATUS_ROUTE_PATTERN.test(requestPath)
  );
}

export function shouldSkipEncryptionRequest(request: Request): boolean {
  if (request.method === 'OPTIONS' || request.method === 'HEAD') {
    return true;
  }

  const contentType = request.headers['content-type'] ?? '';

  if (contentType.includes('multipart/form-data')) {
    return true;
  }

  const requestPath = request.originalUrl.split('?')[0] ?? request.path;

  if (shouldSkipByPath(requestPath)) {
    return true;
  }

  return false;
}

export function shouldSkipEncryptionResponse(request: Request): boolean {
  if (request.method === 'OPTIONS' || request.method === 'HEAD') {
    return true;
  }

  const requestPath = request.originalUrl.split('?')[0] ?? request.path;

  if (shouldSkipByPath(requestPath)) {
    return true;
  }

  return false;
}

export function requestHasJsonBody(request: Request): boolean {
  if (request.method === 'GET' || request.method === 'DELETE' || request.method === 'HEAD') {
    return false;
  }

  const contentType = request.headers['content-type'] ?? '';

  if (contentType.includes('multipart/form-data')) {
    return false;
  }

  if (request.body === undefined || request.body === null) {
    return false;
  }

  if (typeof request.body === 'object' && Object.keys(request.body as object).length === 0) {
    return true;
  }

  return typeof request.body === 'object';
}
