import { CognitoIdentityProviderClient, AdminCreateUserCommand, AdminGetUserCommand, AdminUpdateUserAttributesCommand, AdminInitiateAuthCommand, AdminRespondToAuthChallengeCommand } from '@aws-sdk/client-cognito-identity-provider';

const REGION = process.env.AWS_REGION || 'us-east-1';
const USER_POOL_ID = process.env.USER_POOL_ID || '';
const USER_POOL_CLIENT_ID = process.env.USER_POOL_CLIENT_ID || '';

const client = new CognitoIdentityProviderClient({ region: REGION });

export interface UserAttributes {
  email?: string;
  email_verified?: string;
  display_name?: string;
  is_admin?: string;
}

export async function createUser(email: string, password: string, displayName: string): Promise<{ userId: string; email: string }> {
  const command = new AdminCreateUserCommand({
    UserPoolId: USER_POOL_ID,
    Username: email,
    UserAttributes: [
      { Name: 'email', Value: email },
      { Name: 'email_verified', Value: 'true' },
      { Name: 'custom:display_name', Value: displayName },
    ],
    TemporaryPassword: password,
    MessageAction: 'SUPPRESS',
  });

  const result = await client.send(command);
  const userId = result.User?.Username || email;

  // Set permanent password
  const authCommand = new AdminRespondToAuthChallengeCommand({
    UserPoolId: USER_POOL_ID,
    ClientId: USER_POOL_CLIENT_ID,
    ChallengeName: 'ADMIN_NO_SRP_AUTH',
    ChallengeResponses: {
      USERNAME: email,
      PASSWORD: password,
      NEW_PASSWORD: password,
    },
  });

  await client.send(authCommand);

  return { userId, email };
}

export async function getUser(email: string): Promise<UserAttributes | null> {
  try {
    const command = new AdminGetUserCommand({
      UserPoolId: USER_POOL_ID,
      Username: email,
    });
    const result = await client.send(command);

    const attrs: UserAttributes = {};
    result.UserAttributes?.forEach(attr => {
      if (attr.Name === 'email') attrs.email = attr.Value;
      if (attr.Name === 'email_verified') attrs.email_verified = attr.Value;
      if (attr.Name === 'custom:display_name') attrs.display_name = attr.Value;
      if (attr.Name === 'custom:is_admin') attrs.is_admin = attr.Value;
    });

    return attrs;
  } catch {
    return null;
  }
}

export async function authenticateUser(email: string, password: string): Promise<{ accessToken: string; idToken: string; refreshToken?: string } | null> {
  const command = new AdminInitiateAuthCommand({
    UserPoolId: USER_POOL_ID,
    ClientId: USER_POOL_CLIENT_ID,
    AuthFlow: 'ADMIN_NO_SRP_AUTH',
    AuthParameters: {
      USERNAME: email,
      PASSWORD: password,
    },
  });

  const result = await client.send(command);

  if (result.AuthenticationResult) {
    return {
      accessToken: result.AuthenticationResult.AccessToken!,
      idToken: result.AuthenticationResult.IdToken!,
      refreshToken: result.AuthenticationResult.RefreshToken,
    };
  }

  return null;
}

export async function getUserByToken(token: string): Promise<UserAttributes | null> {
  // This would decode the JWT and get user attributes
  // For simplicity, we'll return null here and let the Lambda handler validate
  return null;
}

export async function updateUserAttributes(email: string, attributes: Record<string, string>): Promise<void> {
  const command = new AdminUpdateUserAttributesCommand({
    UserPoolId: USER_POOL_ID,
    Username: email,
    UserAttributes: Object.entries(attributes).map(([Name, Value]) => ({ Name, Value })),
  });

  await client.send(command);
}

export function verifyToken(token: string): { userId: string; email: string; isAdmin: boolean } | null {
  // In production, use jwt.verify() from 'jsonwebtoken' package
  // This is a placeholder for server-side token verification
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());

    return {
      userId: payload.sub,
      email: payload.email,
      isAdmin: payload['custom:is_admin'] === 'true',
    };
  } catch {
    return null;
  }
}