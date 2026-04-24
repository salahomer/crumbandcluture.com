import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, serverError } from '../shared/errors';
import { getStats } from '../shared/dynamodb';

export const handler: APIGatewayProxyHandler = async () => {
  try {
    const stats = await getStats();

    return success({
      stats,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    return serverError('Failed to get stats');
  }
};