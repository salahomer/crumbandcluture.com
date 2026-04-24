import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, badRequest, serverError } from '../shared/errors';
import { queryRecipes } from '../shared/dynamodb';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const params = event.queryStringParameters || {};
    const style = params.style || undefined;
    const limit = parseInt(params.limit || '20', 10);
    const lastKey = params.lastKey ? JSON.parse(params.lastKey) : undefined;

    const result = await queryRecipes({ style, limit, lastKey });

    return success({
      recipes: result.items,
      count: result.count,
      lastKey: result.lastKey,
    });
  } catch (err) {
    console.error('List recipes error:', err);
    return serverError('Failed to list recipes');
  }
};