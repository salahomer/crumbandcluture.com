import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, badRequest, forbidden, serverError } from '../shared/errors';
import { putRecipe, updateUser } from '../shared/dynamodb';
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
    if (!event.body) {
      return badRequest('Request body is required');
    }

    const body = JSON.parse(event.body);
    const { title, recipeText, story, style, hydration, imageUrl, tags, guestToken } = body;

    // Validate required fields
    if (!title || !recipeText || !story || !style) {
      return badRequest('Title, recipe text, story, and style are required');
    }

    if (title.length < 5 || title.length > 100) {
      return badRequest('Title must be 5-100 characters');
    }

    if (recipeText.length < 10 || recipeText.length > 5000) {
      return badRequest('Recipe text must be 10-5000 characters');
    }

    if (story.length < 10 || story.length > 2000) {
      return badRequest('Story must be 10-2000 characters');
    }

    const validStyles = ['Sourdough', 'Baguette', 'Focaccia', 'Rye', 'Milk Bread', 'Ciabatta', 'Other'];
    if (!validStyles.includes(style)) {
      return badRequest(`Style must be one of: ${validStyles.join(', ')}`);
    }

    if (hydration && (hydration < 45 || hydration > 110)) {
      return badRequest('Hydration must be between 45 and 110');
    }

    // Get user from token or guest token
    let userId: string | undefined;
    let isGuest = false;

    const authHeader = event.headers.Authorization || event.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);
      if (decoded) {
        userId = decoded.userId;
      }
    }

    if (!userId && guestToken) {
      userId = `guest:${guestToken}`;
      isGuest = true;
    }

    if (!userId) {
      return forbidden('Authentication required to create recipes');
    }

    // For guests, check recipe count
    if (isGuest) {
      // Note: In a real implementation, you'd track guest recipes
      // For now, we'll allow up to 3
      // This would need to be implemented with a guest tracking mechanism
    }

    const recipeId = generateId();
    const recipe = await putRecipe(recipeId, {
      userId,
      displayName: body.displayName || 'Anonymous Baker',
      title,
      recipeText,
      story,
      style,
      hydration: hydration || 75,
      imageUrl,
      tags: tags?.slice(0, 5) || [],
    });

    return success({
      recipe,
      message: 'Recipe created successfully',
    }, 201);
  } catch (err) {
    console.error('Create recipe error:', err);
    return serverError('Failed to create recipe');
  }
};