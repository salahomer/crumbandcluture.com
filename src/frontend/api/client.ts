/**
 * Crumbs & Culture API Client
 * Handles all API communication with the backend
 */

const API_BASE_URL = process.env.API_BASE_URL || 'https://api.crumbsandculture.com/api';

class ApiClient {
  private baseUrl: string;
  private accessToken: string | null = null;
  private idToken: string | null = null;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
    this.loadTokens();
  }

  private loadTokens() {
    if (typeof window !== 'undefined') {
      this.accessToken = localStorage.getItem('accessToken');
      this.idToken = localStorage.getItem('idToken');
    }
  }

  private saveTokens(accessToken: string, idToken: string, refreshToken?: string) {
    this.accessToken = accessToken;
    this.idToken = idToken;
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('idToken', idToken);
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
      }
    }
  }

  clearTokens() {
    this.accessToken = null;
    this.idToken = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('idToken');
      localStorage.removeItem('refreshToken');
    }
  }

  isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  private async request<T>(
    method: string,
    endpoint: string,
    body?: any,
    authenticated = false
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (authenticated && this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    const options: RequestInit = {
      method,
      headers,
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(data.error || 'Request failed', response.status, data.code);
    }

    return data;
  }

  // Auth endpoints
  async register(email: string, password: string, displayName: string) {
    const data = await this.request<any>('POST', '/auth/register', {
      email,
      password,
      displayName,
    });
    return data;
  }

  async login(email: string, password: string) {
    const data = await this.request<any>('POST', '/auth/login', { email, password });
    this.saveTokens(data.accessToken, data.idToken, data.refreshToken);
    return data;
  }

  async logout() {
    try {
      await this.request('POST', '/auth/logout', {}, true);
    } finally {
      this.clearTokens();
    }
  }

  async getCurrentUser() {
    const data = await this.request<any>('GET', '/auth/me', undefined, true);
    return data.user;
  }

  // Recipe endpoints
  async listRecipes(params?: { style?: string; limit?: number; lastKey?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.style) queryParams.set('style', params.style);
    if (params?.limit) queryParams.set('limit', params.limit.toString());
    if (params?.lastKey) queryParams.set('lastKey', params.lastKey);

    const endpoint = `/recipes${queryParams.toString() ? `?${queryParams}` : ''}`;
    return this.request<any>('GET', endpoint);
  }

  async getRecipe(id: string) {
    return this.request<any>('GET', `/recipes/${id}`);
  }

  async createRecipe(recipe: RecipeInput, guestToken?: string) {
    return this.request<any>('POST', '/recipes', { ...recipe, guestToken }, !!guestToken);
  }

  async updateRecipe(id: string, recipe: Partial<RecipeInput>) {
    return this.request<any>('PUT', `/recipes/${id}`, recipe, true);
  }

  async deleteRecipe(id: string) {
    return this.request<any>('DELETE', `/recipes/${id}`, undefined, true);
  }

  // Star endpoints
  async starRecipe(recipeId: string) {
    return this.request<any>('POST', `/recipes/${recipeId}/star`, {}, true);
  }

  async unstarRecipe(recipeId: string) {
    return this.request<any>('DELETE', `/recipes/${recipeId}/star`, undefined, true);
  }

  // Review endpoints
  async listReviews(recipeId: string) {
    return this.request<any>('GET', `/recipes/${recipeId}/reviews`);
  }

  async createReview(recipeId: string, rating: number, content: string) {
    return this.request<any>('POST', `/recipes/${recipeId}/reviews', { rating, content }, true);
  }

  // Discussion endpoints
  async listDiscussions(recipeId: string) {
    return this.request<any>('GET', `/recipes/${recipeId}/discussions`);
  }

  async createDiscussion(recipeId: string, content: string, parentId?: string) {
    return this.request<any>(
      'POST',
      `/recipes/${recipeId}/discussions`,
      { content, parentId },
      true
    );
  }

  // Admin endpoints
  async getAdminStats() {
    return this.request<any>('GET', '/admin/stats', undefined, true);
  }

  async getAdminUsers(params?: { search?: string; limit?: number }) {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.set('search', params.search);
    if (params?.limit) queryParams.set('limit', params.limit.toString());

    const endpoint = `/admin/users${queryParams.toString() ? `?${queryParams}` : ''}`;
    return this.request<any>('GET', endpoint, undefined, true);
  }

  async banUser(userId: string, reason: string) {
    return this.request<any>('POST', `/admin/users/${userId}/ban`, { reason }, true);
  }

  async getFlaggedContent() {
    return this.request<any>('GET', '/admin/flagged', undefined, true);
  }

  async deleteFlaggedContent(type: string, id: string) {
    return this.request<any>('DELETE', `/admin/content/${type}/${id}`, undefined, true);
  }
}

export class ApiError extends Error {
  constructor(message: string, public statusCode: number, public code?: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface RecipeInput {
  title: string;
  recipeText: string;
  story: string;
  style: string;
  hydration?: number;
  imageUrl?: string;
  tags?: string[];
  displayName?: string;
}

export interface User {
  userId: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  tier: 'free' | 'bronze' | 'silver' | 'gold';
  isAdmin: boolean;
  createdAt: string;
}

export interface Recipe {
  recipeId: string;
  userId: string;
  displayName: string;
  title: string;
  recipeText: string;
  story: string;
  style: string;
  hydration: number;
  imageUrl?: string;
  tags: string[];
  starsCount: number;
  reviewsCount: number;
  isSponsored: boolean;
  sponsorId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  reviewId: string;
  recipeId: string;
  userId: string;
  displayName: string;
  rating: number;
  content: string;
  imageUrl?: string;
  helpfulCount: number;
  createdAt: string;
}

export interface Discussion {
  discussionId: string;
  recipeId: string;
  userId: string;
  displayName: string;
  content: string;
  parentId?: string;
  createdAt: string;
}

// Export singleton instance
export const api = new ApiClient();