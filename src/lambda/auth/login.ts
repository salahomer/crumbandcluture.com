import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, badRequest, unauthorized, serverError } from '../shared/errors';
import { authenticateUser, getUser } from '../shared/cognito';
import { getUserByEmail } from '../shared/dynamodb';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    if (!event.body) {
      return badRequest('Request body is required');
    }

    const { email, password } = JSON.parse(event.body);

    if (!email || !password) {
      return badRequest('Email and password are required');
    }

    // Authenticate with Cognito
    const authResult = await authenticateUser(email, password);

    if (!authResult) {
      return unauthorized('Invalid email or password');
    }

    // Get user profile from DynamoDB
    const user = await getUserByEmail(email);

    return success({
      accessToken: authResult.accessToken,
      idToken: authResult.idToken,
      refreshToken: authResult.refreshToken,
      user: user ? {
        userId: user.userId,
        email: user.email,
        displayName: user.displayName,
        tier: user.tier,
        isAdmin: user.isAdmin,
      } : null,
    });
  } catch (err) {
    console.error('Login error:', err);
    return unauthorized('Invalid email or password');
  }
};