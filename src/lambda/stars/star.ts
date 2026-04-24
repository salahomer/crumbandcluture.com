import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, badRequest, forbidden, conflict, serverError } from '../shared/errors';
import { putStar, getRecipe, updateRecipeStars } from '../shared/dynamodb';
import { verifyToken } from '../shared/cognito';

function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const recipeId = event.pathParameters?.id;

    if (!recipeId) {
      return badRequest('Recipe ID is required');
    }

    // Get user from token
    const authHeader = event.headers.Authorization || event.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return forbidden('Authentication required to star recipes');
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return forbidden('Invalid token');
    }

    // Check if recipe exists
    const recipe = await getRecipe(recipeId);
    if (!recipe) {
      return badRequest('Recipe not found');
    }

    // Cannot star own recipe
    if (decoded.userId === recipe.userId) {
      return conflict('Cannot star your own recipe');
    }

    // Create star
    const starId = generateId();
    await putStar(starId, {
      recipeId,
      userId: decoded.userId,
      guestToken: undefined,
    });

    // Update recipe star count
    await updateRecipeStars(recipeId, 1);

    return success({
      message: 'Recipe starred successfully',
      starsCount: (recipe.starsCount || 0) + 1,
    }, 201);
  } catch (err) {
    console.error('Star recipe error:', err);
    return serverError('Failed to star recipe');
  }
};