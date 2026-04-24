export interface ApiResponse<T = any> {
  statusCode: number;
  body: T;
  headers?: Record<string, string>;
}

export function success<T>(data: T, statusCode = 200): ApiResponse<T> {
  return {
    statusCode,
    body: data,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    },
  };
}

export function error(statusCode: number, message: string, code?: string): ApiResponse<{ error: string; code?: string }> {
  return {
    statusCode,
    body: { error: message, code },
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  };
}

export function badRequest(message = 'Bad request'): ApiResponse<any> {
  return error(400, message, 'BAD_REQUEST');
}

export function unauthorized(message = 'Unauthorized'): ApiResponse<any> {
  return error(401, message, 'UNAUTHORIZED');
}

export function forbidden(message = 'Forbidden'): ApiResponse<any> {
  return error(403, message, 'FORBIDDEN');
}

export function notFound(message = 'Not found'): ApiResponse<any> {
  return error(404, message, 'NOT_FOUND');
}

export function conflict(message = 'Conflict'): ApiResponse<any> {
  return error(409, message, 'CONFLICT');
}

export function serverError(message = 'Internal server error'): ApiResponse<any> {
  return error(500, message, 'SERVER_ERROR');
}