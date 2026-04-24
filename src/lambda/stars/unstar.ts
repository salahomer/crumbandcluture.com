import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, badRequest, forbidden, serverError } from '../shared/errors';
import { deleteStar, updateRecipeStars } from '../shared/dynamodb';
import { verifyToken } from '../shared/cognito';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const recipeId = event.pathParameters?.id;

    if (!recipeId) {
      return badRequest('Recipe ID is required');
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

    // Delete star
    const deleted = await deleteStar(recipeId, decoded.userId);

    if (deleted) {
      await updateRecipeStars(recipeId, -1);
    }

    return success({
      message: deleted ? 'Recipe unstarred' : 'Star not found',
    });
  } catch (err) {
    console.error('Unstar recipe error:', err);
    return serverError('Failed to unstar recipe');
  }
};