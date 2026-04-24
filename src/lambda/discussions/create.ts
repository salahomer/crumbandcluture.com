import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, badRequest, forbidden, notFound, serverError } from '../shared/errors';
import { putDiscussion, getRecipe } from '../shared/dynamodb';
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

    if (!event.body) {
      return badRequest('Request body is required');
    }

    const authHeader = event.headers.Authorization || event.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return forbidden('Authentication required for discussions');
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return forbidden('Invalid token');
    }

    const { content, parentId } = JSON.parse(event.body);

    if (!content || content.length < 10 || content.length > 2000) {
      return badRequest('Discussion must be 10-2000 characters');
    }

    const recipe = await getRecipe(recipeId);
    if (!recipe) {
      return notFound('Recipe not found');
    }

    const discussionId = generateId();
    const discussion = await putDiscussion(discussionId, {
      recipeId,
      userId: decoded.userId,
      displayName: decoded.email,
      content,
      parentId,
    });

    return success({
      discussion,
      message: 'Discussion created successfully',
    }, 201);
  } catch (err) {
    console.error('Create discussion error:', err);
    return serverError('Failed to create discussion');
  }
};