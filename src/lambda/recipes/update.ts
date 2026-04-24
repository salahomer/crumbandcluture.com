import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, badRequest, notFound, forbidden, serverError } from '../shared/errors';
import { getRecipe, putRecipe } from '../shared/dynamodb';
import { verifyToken } from '../shared/cognito';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const recipeId = event.pathParameters?.id;

    if (!recipeId) {
      return badRequest('Recipe ID is required');
    }

    if (!event.body) {
      return badRequest('Request body is required');
    }

    const body = JSON.parse(event.body);
    const { title, recipeText, story, style, hydration, imageUrl, tags } = body;

    // Verify ownership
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

    if (!decoded || decoded.userId !== recipe.userId) {
      return forbidden('Not authorized to update this recipe');
    }

    // Update recipe
    const updatedRecipe = await putRecipe(recipeId, {
      ...recipe,
      title: title || recipe.title,
      recipeText: recipeText || recipe.recipeText,
      story: story || recipe.story,
      style: style || recipe.style,
      hydration: hydration || recipe.hydration,
      imageUrl: imageUrl !== undefined ? imageUrl : recipe.imageUrl,
      tags: tags?.slice(0, 5) || recipe.tags,
    });

    return success({
      recipe: updatedRecipe,
      message: 'Recipe updated successfully',
    });
  } catch (err) {
    console.error('Update recipe error:', err);
    return serverError('Failed to update recipe');
  }
};