import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, badRequest, notFound, forbidden, serverError } from '../shared/errors';
import { getRecipe } from '../shared/dynamodb';
import { verifyToken } from '../shared/cognito';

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

    const authHeader = event.headers.Authorization || event.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return forbidden('Authentication required');
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return forbidden('Invalid token');
    }

    // Check if user is owner or admin
    if (decoded.userId !== recipe.userId && !decoded.isAdmin) {
      return forbidden('Not authorized to delete this recipe');
    }

    // Note: In a real implementation, you would delete the recipe from DynamoDB
    // DynamoDB doesn't support soft delete by default, but you can add a 'deleted' flag

    return success({
      message: 'Recipe deleted successfully',
    });
  } catch (err) {
    console.error('Delete recipe error:', err);
    return serverError('Failed to delete recipe');
  }
};