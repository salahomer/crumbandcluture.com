import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, badRequest, forbidden, conflict, serverError } from '../shared/errors';
import { putReview, getRecipe } from '../shared/dynamodb';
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

    // Authentication required for reviews
    const authHeader = event.headers.Authorization || event.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return forbidden('Authentication required to write reviews');
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return forbidden('Invalid token');
    }

    const { rating, content } = JSON.parse(event.body);

    if (!rating || rating < 1 || rating > 5) {
      return badRequest('Rating must be between 1 and 5');
    }

    if (!content || content.length < 20 || content.length > 2000) {
      return badRequest('Review must be 20-2000 characters');
    }

    const recipe = await getRecipe(recipeId);
    if (!recipe) {
      return notFound('Recipe not found');
    }

    const reviewId = generateId();
    const review = await putReview(reviewId, {
      recipeId,
      userId: decoded.userId,
      displayName: decoded.email,
      rating,
      content,
      imageUrl: undefined,
    });

    return success({
      review,
      message: 'Review created successfully',
    }, 201);
  } catch (err) {
    console.error('Create review error:', err);
    return serverError('Failed to create review');
  }
};