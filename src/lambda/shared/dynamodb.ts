import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  QueryCommand,
  UpdateCommand,
  DeleteCommand,
  ScanCommand
} from '@aws-sdk/lib-dynamodb';

const REGION = process.env.AWS_REGION || 'us-east-1';

const client = new DynamoDBClient({ region: REGION });
export const docClient = DynamoDBDocumentClient.from(client, {
  marshallOptions: {
    removeUndefinedValues: true,
    convertClassInstanceToMap: true,
  },
});

export const TABLE_NAME = process.env.TABLE_NAME || 'tst-dynamodb-crumbsandculture';

// Entity key builders
export const Keys = {
  User: (userId: string) => ({ PK: `USER#${userId}`, SK: 'PROFILE' }),
  Recipe: (recipeId: string) => ({ PK: `RECIPE#${recipeId}`, SK: 'METADATA' }),
  Review: (recipeId: string, reviewId: string) => ({ PK: `RECIPE#${recipeId}`, SK: `REVIEW#${reviewId}` }),
  Discussion: (recipeId: string, discussionId: string) => ({ PK: `RECIPE#${recipeId}`, SK: `DISCUSSION#${discussionId}` }),
  Star: (recipeId: string, starId: string) => ({ PK: `RECIPE#${recipeId}`, SK: `STAR#${starId}` }),
  Sponsor: (sponsorId: string) => ({ PK: `SPONSOR#${sponsorId}`, SK: 'METADATA' }),
};

export const GSI = {
  byType: (entityType: string, date: string) => ({ GSI1PK: entityType, GSI1SK: date }),
  byUser: (userId: string, date: string) => ({ GSI2PK: userId, GSI2SK: date }),
  byRecipe: (recipeId: string, date: string) => ({ GSI3PK: recipeId, GSI3SK: date }),
  byStyle: (style: string, date: string) => ({ GSI4PK: style, GSI4SK: date }),
};

export async function getUser(userId: string) {
  const result = await docClient.send(new GetCommand({
    TableName: TABLE_NAME,
    ...Keys.User(userId),
  }));
  return result.Item;
}

export async function getUserByEmail(email: string) {
  const result = await docClient.send(new ScanCommand({
    TableName: TABLE_NAME,
    FilterExpression: 'email = :email AND entityType = :type',
    ExpressionAttributeValues: { ':email': email, ':type': 'USER' },
  }));
  return result.Items?.[0];
}

export async function putUser(userId: string, data: Record<string, any>) {
  const now = new Date().toISOString();
  const item = {
    entityType: 'USER',
    ...Keys.User(userId),
    ...GSI.byType('USER', now),
    userId,
    createdAt: now,
    updatedAt: now,
    ...data,
  };
  await docClient.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
  return item;
}

export async function updateUser(userId: string, updates: Record<string, any>) {
  const now = new Date().toISOString();
  const result = await docClient.send(new UpdateCommand({
    TableName: TABLE_NAME,
    Key: Keys.User(userId),
    UpdateExpression: 'SET ' + Object.keys(updates).map((k, i) => `#k${i} = :v${i}`).join(', ') + ', updatedAt = :now',
    ExpressionAttributeNames: Object.fromEntries(Object.keys(updates).map((k, i) => [`#k${i}`, k])),
    ExpressionAttributeValues: { ...Object.fromEntries(Object.keys(updates).map((k, i) => [`:v${i}`, updates[k]])), ':now': now },
    ReturnValues: 'ALL_NEW',
  }));
  return result.Attributes;
}

export async function putRecipe(recipeId: string, data: Record<string, any>) {
  const now = new Date().toISOString();
  const item = {
    entityType: 'RECIPE',
    ...Keys.Recipe(recipeId),
    ...GSI.byType('RECIPE', now),
    ...GSI.byUser(data.userId, now),
    ...GSI.byStyle(data.style, now),
    recipeId,
    starsCount: 0,
    reviewsCount: 0,
    isSponsored: false,
    createdAt: now,
    updatedAt: now,
    ...data,
  };
  await docClient.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
  return item;
}

export async function getRecipe(recipeId: string) {
  const result = await docClient.send(new GetCommand({
    TableName: TABLE_NAME,
    ...Keys.Recipe(recipeId),
  }));
  return result.Item;
}

export async function queryRecipes(params: { style?: string; limit?: number; lastKey?: Record<string, string> }) {
  const { style, limit = 20, lastKey } = params;

  let command;
  if (style) {
    command = new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: 'GSI4',
      KeyConditionExpression: 'GSI4PK = :style',
      ExpressionAttributeValues: { ':style': style },
      ScanIndexForward: false,
      Limit: limit,
      ExclusiveStartKey: lastKey,
    });
  } else {
    command = new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: 'GSI1',
      KeyConditionExpression: 'GSI1PK = :type',
      ExpressionAttributeValues: { ':type': 'RECIPE' },
      ScanIndexForward: false,
      Limit: limit,
      ExclusiveStartKey: lastKey,
    });
  }

  const result = await docClient.send(command);
  return {
    items: result.Items || [],
    lastKey: result.LastEvaluatedKey,
    count: result.Count || 0,
  };
}

export async function updateRecipeStars(recipeId: string, increment: number) {
  const result = await docClient.send(new UpdateCommand({
    TableName: TABLE_NAME,
    Key: Keys.Recipe(recipeId),
    UpdateExpression: 'SET starsCount = starsCount + :inc',
    ExpressionAttributeValues: { ':inc': increment },
    ReturnValues: 'ALL_NEW',
  }));
  return result.Attributes;
}

export async function putStar(starId: string, data: Record<string, any>) {
  const now = new Date().toISOString();
  const item = {
    entityType: 'STAR',
    ...Keys.Star(data.recipeId, starId),
    ...GSI.byType('STAR', now),
    ...GSI.byUser(data.userId, now),
    starId,
    createdAt: now,
    ...data,
  };
  await docClient.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
  return item;
}

export async function deleteStar(recipeId: string, userId: string) {
  const result = await docClient.send(new QueryCommand({
    TableName: TABLE_NAME,
    KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
    ExpressionAttributeValues: {
      ':pk': `RECIPE#${recipeId}`,
      ':prefix': 'STAR#',
    },
    FilterExpression: 'userId = :userId',
    ExpressionAttributeValues: { ':pk': `RECIPE#${recipeId}`, ':prefix': 'STAR#', ':userId': userId },
  }));

  if (result.Items?.[0]) {
    await docClient.send(new DeleteCommand({
      TableName: TABLE_NAME,
      Key: { PK: `RECIPE#${recipeId}`, SK: `STAR#${result.Items[0].starId}` },
    }));
    return true;
  }
  return false;
}

export async function putReview(reviewId: string, data: Record<string, any>) {
  const now = new Date().toISOString();
  const item = {
    entityType: 'REVIEW',
    ...Keys.Review(data.recipeId, reviewId),
    ...GSI.byType('REVIEW', now),
    ...GSI.byRecipe(data.recipeId, now),
    reviewId,
    helpfulCount: 0,
    isFlagged: false,
    createdAt: now,
    ...data,
  };
  await docClient.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));

  // Update recipe review count
  await docClient.send(new UpdateCommand({
    TableName: TABLE_NAME,
    Key: Keys.Recipe(data.recipeId),
    UpdateExpression: 'SET reviewsCount = if_not_exists(reviewsCount, :zero) + :one',
    ExpressionAttributeValues: { ':one': 1, ':zero': 0 },
  }));

  return item;
}

export async function queryReviews(recipeId: string, limit = 20) {
  const result = await docClient.send(new QueryCommand({
    TableName: TABLE_NAME,
    KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
    ExpressionAttributeValues: {
      ':pk': `RECIPE#${recipeId}`,
      ':prefix': 'REVIEW#',
    },
    ScanIndexForward: false,
    Limit: limit,
  }));
  return result.Items || [];
}

export async function putDiscussion(discussionId: string, data: Record<string, any>) {
  const now = new Date().toISOString();
  const sk = data.parentId ? `REPLY#${discussionId}` : `DISCUSSION#${discussionId}`;
  const item = {
    entityType: 'DISCUSSION',
    PK: `RECIPE#${data.recipeId}`,
    SK: sk,
    ...GSI.byType('DISCUSSION', now),
    ...GSI.byRecipe(data.recipeId, now),
    discussionId,
    isFlagged: false,
    createdAt: now,
    ...data,
  };
  await docClient.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
  return item;
}

export async function queryDiscussions(recipeId: string, limit = 20) {
  const result = await docClient.send(new QueryCommand({
    TableName: TABLE_NAME,
    KeyConditionExpression: 'PK = :pk AND (begins_with(SK, :disc) OR begins_with(SK, :reply))',
    ExpressionAttributeValues: {
      ':pk': `RECIPE#${recipeId}`,
      ':disc': 'DISCUSSION#',
      ':reply': 'REPLY#',
    },
    ScanIndexForward: false,
    Limit: limit,
  }));
  return result.Items || [];
}

export async function getStats() {
  const scanAll = async (entityType: string) => {
    const result = await docClient.send(new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: 'GSI1',
      KeyConditionExpression: 'GSI1PK = :type',
      ExpressionAttributeValues: { ':type': entityType },
    }));
    return result.Items || [];
  };

  const [users, recipes, reviews, sponsors] = await Promise.all([
    scanAll('USER'),
    scanAll('RECIPE'),
    scanAll('REVIEW'),
    scanAll('SPONSOR'),
  ]);

  return {
    totalUsers: users.length,
    totalRecipes: recipes.length,
    totalReviews: reviews.length,
    totalSponsors: sponsors.length,
  };
}