import { APIGatewayProxyHandler } from 'aws-lambda';
import { success, badRequest, conflict, serverError } from '../shared/errors';
import { createUser } from '../shared/cognito';
import { putUser, getUserByEmail } from '../shared/dynamodb';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    if (!event.body) {
      return badRequest('Request body is required');
    }

    const { email, password, displayName } = JSON.parse(event.body);

    if (!email || !password || !displayName) {
      return badRequest('Email, password, and display name are required');
    }

    if (password.length < 8) {
      return badRequest('Password must be at least 8 characters');
    }

    if (displayName.length < 2 || displayName.length > 50) {
      return badRequest('Display name must be 2-50 characters');
    }

    // Check if user already exists
    const existing = await getUserByEmail(email);
    if (existing) {
      return conflict('An account with this email already exists');
    }

    // Create user in Cognito
    const { userId } = await createUser(email, password, displayName);

    // Create user profile in DynamoDB
    const user = await putUser(userId, {
      email,
      displayName,
      tier: 'free',
      isAdmin: false,
    });

    return success({
      userId,
      email,
      displayName,
      message: 'Account created successfully. Please check your email for verification.',
    }, 201);
  } catch (err) {
    console.error('Register error:', err);
    return serverError('Failed to create account');
  }
};