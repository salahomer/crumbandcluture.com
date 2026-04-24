import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, badRequest, serverError } from '../shared/errors';
import { getUser } from '../shared/cognito';
import { getUserByEmail } from '../shared/dynamodb';
import { verifyToken } from '../shared/cognito';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const authHeader = event.headers.Authorization || event.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return badRequest('Authorization header required');
    }

    const token = authHeader.substring(7);

    // Verify token and extract email
    const decoded = verifyToken(token);
    if (!decoded) {
      return badRequest('Invalid token');
    }

    // Get user from DynamoDB
    const user = await getUserByEmail(decoded.email);

    if (!user) {
      return success({
        user: null,
        message: 'User profile not found',
      });
    }

    return success({
      user: {
        userId: user.userId,
        email: user.email,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        tier: user.tier,
        isAdmin: user.isAdmin,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error('Get user error:', err);
    return serverError('Failed to get user');
  }
};