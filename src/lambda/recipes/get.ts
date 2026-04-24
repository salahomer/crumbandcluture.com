import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, badRequest, notFound, serverError } from '../shared/errors';
import { getRecipe } from '../shared/dynamodb';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const recipeId = event.pathParameters?.id;

    if (!recipeId) {
      return badRequest('Recipe ID is required');
    }

    const recipe = await getRecipe(recipeId);

    if (!recipe) {
      return notFound('Recipe not found');
    }

    return success({ recipe });
  } catch (err) {
    console.error('Get recipe error:', err);
    return serverError('Failed to get recipe');
  }
};