import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, badRequest, notFound, serverError } from '../shared/errors';
import { queryReviews } from '../shared/dynamodb';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const recipeId = event.pathParameters?.id;

    if (!recipeId) {
      return badRequest('Recipe ID is required');
    }

    const limit = parseInt(event.queryStringParameters?.limit || '20', 10);
    const reviews = await queryReviews(recipeId, limit);

    return success({
      reviews,
      count: reviews.length,
    });
  } catch (err) {
    console.error('List reviews error:', err);
    return serverError('Failed to list reviews');
  }
};