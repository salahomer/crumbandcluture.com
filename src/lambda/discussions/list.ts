import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, badRequest, serverError } from '../shared/errors';
import { queryDiscussions } from '../shared/dynamodb';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const recipeId = event.pathParameters?.id;

    if (!recipeId) {
      return badRequest('Recipe ID is required');
    }

    const limit = parseInt(event.queryStringParameters?.limit || '20', 10);
    const discussions = await queryDiscussions(recipeId, limit);

    return success({
      discussions,
      count: discussions.length,
    });
  } catch (err) {
    console.error('List discussions error:', err);
    return serverError('Failed to list discussions');
  }
};