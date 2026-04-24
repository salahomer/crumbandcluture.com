import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, serverError } from '../shared/errors';

export const handler: APIGatewayProxyHandler = async () => {
  try {
    return success({ message: 'Logged out successfully' });
  } catch (err) {
    console.error('Logout error:', err);
    return serverError('Failed to logout');
  }
};