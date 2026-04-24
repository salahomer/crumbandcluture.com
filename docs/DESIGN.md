# Crumbs & Culture - Technical Design Document

**Version:** 2.0  
**Date:** April 24, 2026  
**Status:** Design Specification  

---

## 1. Executive Summary

**Crumbs & Culture** is a community platform for artisan bread bakers to share recipes, document their baking journeys, and engage with fellow enthusiasts. This document outlines the complete design for evolving the current static Proof of Concept (PoC) into a fully-featured dynamic web application using AWS infrastructure.

### Current State
- Static single-page application using localStorage for data persistence
- Hosted on AWS S3 + CloudFront with HTTPS at crumbsandculture.com
- Artisan visual design with Cormorant Garamond and Manrope typography
- Recipe submission form and community wall display only

### Target State
- Multi-user platform with authentication (Cognito)
- Guest users: limited to 3 recipes, can star recipes
- Registered users: unlimited recipes, can review and discuss
- Sponsor advertisement system (non-intrusive)
- Admin console for moderation and sponsor management
- AWS-native infrastructure with DynamoDB

---

## 2. Naming Convention

All AWS resources follow the pattern: `{env}-{service}-{name}`

| Environment | Prefix | Description |
|-------------|--------|-------------|
| Testing | `tst` | Integration testing, development |
| Production | `prd` | Live production environment |

### Resource Naming Examples

```
tst-s3-crumbsandculture-recipes
tst-dynamodb-crumbsandculture-users
tst-lambda-crumbsandculture-api
tst-cognito-crumbsandculture-userpool
prd-s3-crumbsandculture-recipes
prd-dynamodb-crumbsandculture-users
```

---

## 3. User Roles & Permissions

| Feature | Guest (Anonymous) | Registered User | Admin |
|---------|-------------------|-----------------|-------|
| View recipes | Yes | Yes | Yes |
| Add recipe | Max 3 | Unlimited | Unlimited |
| Star recipes | Yes | Yes | Yes |
| Write reviews | No | Yes | Yes |
| Participate in discussions | No | Yes | Yes |
| Delete own content | No | Yes (own) | Yes (all) |
| Moderate content | No | No | Yes |
| Manage sponsors | No | No | Yes |
| Access admin console | No | No | Yes |

### Guest Limitation Implementation
- Track guest recipes via browser fingerprint or session token stored in localStorage
- Display persistent notice when limit reached: "You've shared 3 recipes. Register to share more and join the discussion."
- Offer one-click registration CTA before adding 4th recipe

---

## 4. Feature Specifications

### 4.1 Authentication System

**Registration Flow:**
- Email/password registration with email verification via Cognito
- Social login: Google OAuth (Phase 2)
- Password reset via email link

**Login Flow:**
- Email + password authentication via Cognito
- "Remember me" checkbox for persistent session
- JWT tokens stored in HTTP-only cookies

**Guest Detection:**
- Generate unique guest token on first visit (localStorage)
- Associate guest token with recipe submissions
- Prompt registration when attempting to engage beyond permissions

### 4.2 Recipe Management

**Recipe Fields:**
- Baker display name (required)
- Recipe title (required)
- Full recipe text (required, markdown supported)
- Bake story/narrative (required)
- Bread style: Sourdough, Baguette, Focaccia, Rye, Milk Bread, Ciabatta, Other
- Hydration percentage: 45-110%
- Image uploads: single crumb shot, max 5MB, JPEG/PNG/WebP
- Tags: optional user-defined tags (max 5)

### 4.3 Review & Discussion System

**Review Structure:**
- Rating: 1-5 stars (required)
- Written review: minimum 20 characters, max 2000
- Photo attachment: optional

**Discussion Structure:**
- Threaded replies on recipes
- Upvote useful reviews

### 4.4 Star/Rating System

**Guest Stars:**
- Tracked via localStorage fingerprint
- Visible publicly as counts only

**User Stars:**
- Stored server-side with user association
- Personal star list in user profile

---

## 5. Technical Architecture

### 5.1 AWS Stack

**Frontend:**
- S3 Static Website Hosting
- CloudFront CDN with SSL (already configured)

**Backend:**
- API Gateway (REST API)
- Lambda Functions (Node.js)
- DynamoDB (primary database)

**Authentication:**
- Amazon Cognito (User Pools)
- JWT tokens for session management

**File Storage:**
- S3 bucket for recipe images

**Infrastructure:**
- AWS CloudFormation for IaC
- Separate stacks for TST and PRD environments

### 5.2 System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      CloudFront CDN                         │
│                   (Existing: crumbsandculture.com)          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    S3 Static Website                         │
│           (tst/prd-s3-crumbsandculture-web)                 │
│                                                               │
│   ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│   │   index     │  │   /auth/*   │  │    /admin/*     │   │
│   │   pages     │  │   pages     │  │   (admin only)  │   │
│   └─────────────┘  └──────────────┘  └──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     API Gateway                              │
│            (tst/prd-apigw-crumbsandculture)                 │
└─────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│   Lambda      │    │   Lambda      │    │   Lambda      │
│   Auth        │    │   Recipes     │    │   Sponsors    │
│   Functions   │    │   Functions   │    │   Functions   │
└───────────────┘    └───────────────┘    └───────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│    Cognito    │    │   DynamoDB    │    │   S3         │
│  User Pool    │    │   Tables      │    │   Images     │
└───────────────┘    └───────────────┘    └───────────────┘
```

### 5.3 DynamoDB Data Model

DynamoDB uses a single-table design pattern with composite keys.

**Table Name:** `{env}-dynamodb-crumbsandculture`

**Primary Key:** `PK` (Partition Key) + `SK` (Sort Key)

#### Global Secondary Indexes (GSIs)

| GSI Name | PK | SK | Purpose |
|----------|----|----|---------|
| GSI1 | entityType | createdAt | List all entities by type |
| GSI2 | userId | createdAt | User's recipes |
| GSI3 | recipeId | createdAt | Recipe's reviews/discussions |
| GSI4 | style | createdAt | Filter by bread style |

#### Entity Schemas

**User:**
```
PK: USER#{userId}
SK: PROFILE
GSI1PK: USER
GSI2PK: {userId}

Attributes:
- entityType: "USER"
- userId: string (UUID)
- email: string
- passwordHash: string
- displayName: string
- avatarUrl: string (optional)
- tier: "free" | "bronze" | "silver" | "gold"
- isAdmin: boolean
- createdAt: string (ISO8601)
- updatedAt: string (ISO8601)
```

**Recipe:**
```
PK: RECIPE#{recipeId}
SK: METADATA
GSI1PK: RECIPE
GSI2PK: {userId}
GSI3PK: {recipeId}
GSI4PK: {style}

Attributes:
- entityType: "RECIPE"
- recipeId: string (UUID)
- userId: string (UUID)
- guestToken: string (optional)
- title: string
- recipeText: string
- story: string
- style: string
- hydration: number
- imageUrl: string (optional)
- tags: string[]
- starsCount: number
- reviewsCount: number
- isSponsored: boolean
- sponsorId: string (optional)
- createdAt: string (ISO8601)
- updatedAt: string (ISO8601)
```

**Review:**
```
PK: RECIPE#{recipeId}
SK: REVIEW#{reviewId}
GSI1PK: REVIEW
GSI3PK: {recipeId}

Attributes:
- entityType: "REVIEW"
- reviewId: string (UUID)
- recipeId: string (UUID)
- userId: string (UUID)
- rating: number (1-5)
- content: string
- imageUrl: string (optional)
- helpfulCount: number
- isFlagged: boolean
- createdAt: string (ISO8601)
```

**Discussion:**
```
PK: RECIPE#{recipeId}
SK: DISCUSSION#{discussionId}
GSI1PK: DISCUSSION
GSI3PK: {recipeId}

Attributes:
- entityType: "DISCUSSION"
- discussionId: string (UUID)
- recipeId: string (UUID)
- userId: string (UUID)
- parentId: string (optional for replies)
- content: string
- isFlagged: boolean
- createdAt: string (ISO8601)
```

**Star:**
```
PK: RECIPE#{recipeId}
SK: STAR#{starId}
GSI1PK: STAR
GSI2PK: {userId}

Attributes:
- entityType: "STAR"
- starId: string (UUID)
- recipeId: string (UUID)
- userId: string (UUID)
- guestToken: string (optional)
- createdAt: string (ISO8601)
```

**Sponsor:**
```
PK: SPONSOR#{sponsorId}
SK: METADATA
GSI1PK: SPONSOR

Attributes:
- entityType: "SPONSOR"
- sponsorId: string (UUID)
- name: string
- tier: "bronze" | "silver" | "gold"
- logoUrl: string
- websiteUrl: string
- contactEmail: string
- isActive: boolean
- createdAt: string (ISO8601)
```

### 5.4 API Endpoints

**Base URL:** `https://{api-id}.execute-api.{region}.amazonaws.com/{stage}`

**Auth:**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /auth/register | Register new user | None |
| POST | /auth/login | User login | None |
| POST | /auth/logout | User logout | Required |
| POST | /auth/forgot-password | Request password reset | None |
| POST | /auth/confirm-forgot-password | Reset password | None |
| GET | /auth/me | Get current user | Required |

**Recipes:**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /recipes | List recipes | None |
| GET | /recipes/{id} | Get recipe | None |
| POST | /recipes | Create recipe | Required |
| PUT | /recipes/{id} | Update recipe | Owner |
| DELETE | /recipes/{id} | Delete recipe | Owner/Admin |
| GET | /recipes/user/{userId} | User's recipes | None |

**Stars:**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /recipes/{id}/star | Star a recipe | Required |
| DELETE | /recipes/{id}/star | Unstar a recipe | Required |
| GET | /users/me/stars | User's starred recipes | Required |

**Reviews:**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /recipes/{id}/reviews | Get recipe reviews | None |
| POST | /recipes/{id}/reviews | Create review | Required |
| PUT | /reviews/{id} | Update review | Owner |
| DELETE | /reviews/{id} | Delete review | Owner/Admin |
| POST | /reviews/{id}/helpful | Mark helpful | Required |
| POST | /reviews/{id}/flag | Flag review | Required |

**Discussions:**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /recipes/{id}/discussions | Get discussions | None |
| POST | /recipes/{id}/discussions | Create discussion | Required |
| PUT | /discussions/{id} | Update discussion | Owner |
| DELETE | /discussions/{id} | Delete discussion | Owner/Admin |
| POST | /discussions/{id}/flag | Flag discussion | Required |

**Sponsors (Public):**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /sponsors | List active sponsors | None |

**Admin:**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /admin/users | List all users | Admin |
| POST | /admin/users/{id}/warn | Warn user | Admin |
| POST | /admin/users/{id}/ban | Ban user | Admin |
| GET | /admin/flagged | List flagged content | Admin |
| DELETE | /admin/content/{type}/{id} | Delete flagged content | Admin |
| CRUD | /admin/sponsors | Manage sponsors | Admin |
| GET | /admin/stats | Platform statistics | Admin |

**Uploads:**
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /uploads/recipe-image | Upload recipe image | Required |
| POST | /uploads/avatar | Upload avatar | Required |
| POST | /admin/uploads/sponsor-logo | Upload sponsor logo | Admin |

---

## 6. AWS Resource Inventory

### 6.1 Environment: TST (Testing)

| Service | Resource Name | Description |
|---------|--------------|-------------|
| S3 | tst-s3-crumbsandculture-web | Static website hosting |
| S3 | tst-s3-crumbsandculture-images | Recipe images storage |
| DynamoDB | tst-dynamodb-crumbsandculture | Main database |
| Cognito | tst-cognito-cc-userpool | User authentication |
| Lambda | tst-lambda-cc-api | API functions (all) |
| API Gateway | tst-apigw-cc-api | REST API |
| CloudFront | tst-cloudfront-cc | CDN (existing) |
| Route53 | Existing | DNS (existing) |

### 6.2 Environment: PRD (Production)

| Service | Resource Name | Description |
|---------|--------------|-------------|
| S3 | prd-s3-crumbsandculture-web | Static website hosting |
| S3 | prd-s3-crumbsandculture-images | Recipe images storage |
| DynamoDB | prd-dynamodb-crumbsandculture | Main database |
| Cognito | prd-cognito-cc-userpool | User authentication |
| Lambda | prd-lambda-cc-api | API functions (all) |
| API Gateway | prd-apigw-cc-api | REST API |
| CloudFront | prd-cloudfront-cc | CDN |
| Route53 | Existing | DNS (existing) |

### 6.3 DynamoDB Table Configuration

**Table Settings:**
- Billing mode: PAY_PER_REQUEST (on-demand)
- Partition key: PK (String)
- Sort key: SK (String)
- Point-in-time recovery: Enabled
- Encryption: AWS managed key

**Capacity Planning:**
- RCU/WCU: On-demand (no provisioning needed)
- Expected throughput: < 100 writes/sec, < 1000 reads/sec for v1

---

## 7. Cost Analysis (AWS)

### Monthly Cost Estimates (TST Environment)

| Service | Free Tier | Estimated Cost |
|---------|-----------|----------------|
| S3 (Web) | 5GB | ~$0.023 |
| S3 (Images) | 1GB | ~$0.023 |
| CloudFront | 10GB/mo | ~$0.85 |
| DynamoDB | 25GB + RCU/WCU | ~$0-5 |
| Cognito | 50k MAU | $0 |
| Lambda | 400k secs | $0 |
| API Gateway | 1M calls | ~$0.35 |
| Route53 | 1 hosted zone | $0.50 |
| **TST Total** | | **~$1.75-6.75/mo** |

### PRD with Growth

| Usage Level | Estimated Cost |
|-------------|-----------------|
| Small (< 100 users) | ~$5-15/mo |
| Medium (< 1000 users) | ~$20-50/mo |
| Large (< 10000 users) | ~$50-150/mo |

**Cost Optimization Tips:**
- DynamoDB on-demand only charges for what you use
- CloudFront caches aggressively
- Lambda free tier is generous
- S3 lifecycle policies for old images

---

## 8. Security Configuration

### 8.1 Cognito Settings

- Password policy: Min 8 chars, require uppercase, number, symbol
- Email verification: Required
- MFA: Optional (recommended for admin)
- Adaptive authentication: Enabled
- User pool advanced security: Enabled

### 8.2 Lambda Permissions

- Least privilege access
- DynamoDB: Read/Write per function
- S3: Pre-signed URLs only
- No wildcard (* in IAM)

### 8.3 API Gateway

- CORS configured
- API key for rate limiting (optional)
- CloudWatch logging
- AWS WAF integration (Phase 2)

---

## 9. Deployment Pipeline

### 9.1 CI/CD Overview

```
┌──────────────────────────────────────────────────────────────┐
│                      GitHub Repository                        │
│                   ( crumbsandculture/main )                   │
└──────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                    GitHub Actions                             │
│         .github/workflows/deploy.yml                          │
└──────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┴───────────────┐
              ▼                               ▼
        ┌──────────┐                   ┌──────────┐
        │   TST    │                   │   PRD    │
        │  Branch  │                   │  Branch  │
        └──────────┘                   └──────────┘
              │                               │
              ▼                               ▼
        ┌──────────────────────────────────────────────┐
        │           AWS CodePipeline (TST)             │
        │  Source → Build → Deploy (tst environment)   │
        └──────────────────────────────────────────────┘
                              │
                              │ (Manual approval)
                              ▼
        ┌──────────────────────────────────────────────┐
        │           AWS CodePipeline (PRD)             │
        │  Source → Build → Deploy (prd environment)  │
        └──────────────────────────────────────────────┘
```

### 9.2 Deployment Scripts

| Script | Purpose |
|--------|---------|
| `scripts/deploy-tst.sh` | Deploy to TST environment |
| `scripts/deploy-prd.sh` | Deploy to PRD environment |
| `scripts/deploy-all.sh` | Deploy both environments |
| `scripts/destroy-tst.sh` | Destroy TST stack |
| `scripts/destroy-prd.sh` | Destroy PRD stack |
| `scripts/setup-infra.sh` | Create CloudFormation stacks |

---

## 10. Implementation Roadmap

### Phase 1: Infrastructure Setup (Week 1)
- [ ] Create CloudFormation templates
- [ ] Set up TST environment
- [ ] Configure Cognito user pool
- [ ] Create DynamoDB tables
- [ ] Deploy Lambda functions (stub)
- [ ] Configure API Gateway

### Phase 2: Core API (Week 2)
- [ ] Implement auth endpoints
- [ ] Implement recipe CRUD
- [ ] Implement star functionality
- [ ] Connect frontend to API

### Phase 3: Community Features (Week 3-4)
- [ ] Implement reviews
- [ ] Implement discussions
- [ ] Guest tracking
- [ ] User profiles

### Phase 4: Admin & Sponsors (Week 5-6)
- [ ] Admin dashboard
- [ ] Moderation tools
- [ ] Sponsor management
- [ ] Sponsored content display

### Phase 5: Production Launch (Week 7)
- [ ] Deploy PRD environment
- [ ] DNS configuration
- [ ] Performance testing
- [ ] Security review

---

## 11. File Structure

```
crumbsandculture/
├── docs/                         # Documentation
│   ├── DESIGN.md                 # This document (v2.0)
│   └── crumbsandcultureusecase.md
├── infrastructure/              # IaC (CloudFormation)
│   ├── base/
│   │   ├── dynamodb.yaml
│   │   ├── cognito.yaml
│   │   ├── iam.yaml
│   │   └── s3.yaml
│   ├── api/
│   │   ├── api-gateway.yaml
│   │   └── lambda.yaml
│   ├── templates/
│   │   ├── tst-environment.yaml
│   │   └── prd-environment.yaml
│   └── scripts/
│       ├── deploy-tst.sh
│       ├── deploy-prd.sh
│       ├── deploy-all.sh
│       ├── destroy-tst.sh
│       ├── destroy-prd.sh
│       └── setup-infra.sh
├── src/                          # Application code
│   ├── lambda/                   # Lambda functions
│   │   ├── auth/
│   │   │   ├── register.ts
│   │   │   ├── login.ts
│   │   │   └── logout.ts
│   │   ├── recipes/
│   │   │   ├── list.ts
│   │   │   ├── get.ts
│   │   │   ├── create.ts
│   │   │   ├── update.ts
│   │   │   └── delete.ts
│   │   ├── stars/
│   │   │   ├── star.ts
│   │   │   └── unstar.ts
│   │   ├── reviews/
│   │   │   ├── list.ts
│   │   │   ├── create.ts
│   │   │   ├── update.ts
│   │   │   └── delete.ts
│   │   ├── discussions/
│   │   │   ├── list.ts
│   │   │   ├── create.ts
│   │   │   ├── update.ts
│   │   │   └── delete.ts
│   │   ├── admin/
│   │   │   ├── users.ts
│   │   │   ├── flagged.ts
│   │   │   ├── sponsors.ts
│   │   │   └── stats.ts
│   │   ├── uploads/
│   │   │   ├── upload-recipe-image.ts
│   │   │   └── upload-avatar.ts
│   │   └── shared/
│   │       ├── dynamodb.ts
│   │       ├── cognito.ts
│   │       ├── s3.ts
│   │       ├── cors.ts
│   │       └── errors.ts
│   ├── frontend/                 # Static website
│   │   ├── index.html
│   │   ├── app.js
│   │   ├── styles.css
│   │   ├── api/                 # API client
│   │   │   └── client.js
│   │   ├── components/
│   │   ├── pages/
│   │   └── utils/
│   └── tests/                   # Unit tests
│       ├── auth/
│       ├── recipes/
│       └── integration/
├── .github/
│   └── workflows/
│       ├── deploy-tst.yml
│       └── deploy-prd.yml
├── package.json
├── tsconfig.json
├── serverless.yml                # Optional (alternative to CF)
└── README.md
```

---

## 12. Migration from v1.0

### Key Changes from PostgreSQL to DynamoDB

1. **Single-table design** instead of multiple tables
2. **No SQL queries** - use Query and Scan operations
3. **Composite keys** for related data access patterns
4. **GSIs** for different access patterns
5. **On-demand capacity** for cost optimization

### Data Migration Strategy

1. Export existing recipes from localStorage
2. Transform to DynamoDB format
3. Use Lambda with S3 trigger for bulk import
4. Verify counts and relationships
5. Update frontend API calls

---

## Appendix A: DynamoDB Access Patterns

| Access Pattern | Query | Index |
|---------------|-------|-------|
| Get user by ID | PK=USER#{id}, SK=PROFILE | Primary |
| List all recipes (recent first) | GSI1: PK=RECIPE, SK between | GSI1 |
| User's recipes | GSI2: PK={userId}, SK between | GSI2 |
| Recipe's reviews | PK=RECIPE#{id}, SK begins RECIPE# | Primary |
| Recipe's discussions | PK=RECIPE#{id}, SK begins DISCUSSION# | Primary |
| Recipes by style | GSI4: PK={style}, SK between | GSI4 |
| User's stars | GSI2: PK={userId}, SK begins STAR# | GSI2 |
| Active sponsors | GSI1: PK=SPONSOR, SK between | GSI1 |

---

## Appendix B: Error Handling

| Error Code | HTTP Status | Description |
|------------|-------------|-------------|
| AUTH_001 | 401 | Invalid credentials |
| AUTH_002 | 401 | Token expired |
| AUTH_003 | 403 | Access denied |
| AUTH_004 | 409 | Email already exists |
| RECIPE_001 | 404 | Recipe not found |
| RECIPE_002 | 400 | Validation error |
| RECIPE_003 | 403 | Not recipe owner |
| GUEST_001 | 403 | Guest recipe limit reached |
| FLAG_001 | 404 | Content not found |
| ADMIN_001 | 403 | Admin access required |

---

*Document Version: 2.0*
*Updated: April 24, 2026*