# Crumbs & Culture - Business Use Case Specification

**Version:** 1.0  
**Date:** April 24, 2026  
**Document Type:** Business Requirements - Use Cases  

---

## 1. Document Purpose

This document captures the business requirements for Crumbs & Culture through detailed use cases. It defines how different user types interact with the system, their goals, workflows, and success criteria. This serves as the foundation for development priorities and acceptance criteria.

---

## 2. Actor Definitions

### Primary Actors

| Actor | Description |
|-------|-------------|
| **Guest** | Anonymous visitor who can browse, submit max 3 recipes, and star recipes. Cannot review or discuss. |
| **Registered User** | Member who has completed email verification. Can add unlimited recipes, review, and discuss. |
| **Admin** | Platform moderator with full content management and sponsor administration rights. |
| **Sponsor** | External business paying for advertising placement. Interacts with admin only. |

### Secondary Actors

| Actor | Description |
|-------|-------------|
| **Email System** | Handles verification emails, password resets, notifications |
| **File Storage Service** | Stores recipe images and sponsor logos |
| **Analytics Service** | Tracks user behavior and engagement metrics |

---

## 3. Use Case Catalog

### Authentication & Access

| ID | Use Case | Actor | Priority |
|----|----------|-------|----------|
| UC-001 | Register as new user | Guest | P0 - Critical |
| UC-002 | Log into account | Registered User | P0 - Critical |
| UC-003 | Log out of account | Registered User | P0 - Critical |
| UC-004 | Reset forgotten password | Guest | P1 - High |
| UC-005 | Verify email address | Guest | P0 - Critical |
| UC-006 | View login status | All | P0 - Critical |

### Recipe Management

| ID | Use Case | Actor | Priority |
|----|----------|-------|----------|
| UC-010 | Browse recipe wall | All | P0 - Critical |
| UC-011 | Search recipes | All | P0 - Critical |
| UC-012 | Filter recipes by style | All | P0 - Critical |
| UC-013 | View single recipe details | All | P0 - Critical |
| UC-014 | Submit new recipe | Guest, Registered | P0 - Critical |
| UC-015 | Edit own recipe | Registered User | P1 - High |
| UC-016 | Delete own recipe | Registered User | P1 - High |
| UC-017 | Upload recipe image | Guest, Registered | P0 - Critical |
| UC-018 | View recipe images | All | P0 - Critical |

### Rating & Feedback

| ID | Use Case | Actor | Priority |
|----|----------|-------|----------|
| UC-020 | Star a recipe | Guest, Registered | P0 - Critical |
| UC-021 | Unstar a recipe | Guest, Registered | P0 - Critical |
| UC-022 | View recipe star count | All | P0 - Critical |
| UC-023 | View recipe reviews | All | P0 - Critical |

### Reviews & Discussions

| ID | Use Case | Actor | Priority |
|----|----------|-------|----------|
| UC-030 | Write recipe review | Registered User | P0 - Critical |
| UC-031 | Edit own review | Registered User | P1 - High |
| UC-032 | Delete own review | Registered User | P1 - High |
| UC-033 | Start recipe discussion thread | Registered User | P0 - Critical |
| UC-034 | Reply to discussion | Registered User | P0 - Critical |
| UC-035 | Edit own discussion reply | Registered User | P1 - High |
| UC-036 | Delete own discussion reply | Registered User | P1 - High |
| UC-037 | Report inappropriate content | Registered User | P2 - Medium |

### User Profile

| ID | Use Case | Actor | Priority |
|----|----------|-------|----------|
| UC-040 | View own profile | Registered User | P1 - High |
| UC-041 | Edit display name | Registered User | P1 - High |
| UC-042 | Upload avatar | Registered User | P2 - Medium |
| UC-043 | View other user's profile | All | P2 - Medium |
| UC-044 | View own recipe history | Registered User | P1 - High |
| UC-045 | View own star list | Registered User | P2 - Medium |

### Sponsor Management (Admin)

| ID | Use Case | Actor | Priority |
|----|----------|-------|----------|
| UC-050 | Add new sponsor | Admin | P1 - High |
| UC-051 | Edit sponsor details | Admin | P1 - High |
| UC-052 | Set sponsor tier | Admin | P1 - High |
| UC-053 | Activate/deactivate sponsor | Admin | P1 - High |
| UC-054 | Create sponsored recipe | Admin | P2 - Medium |
| UC-055 | View sponsor analytics | Admin | P2 - Medium |

### Content Moderation (Admin)

| ID | Use Case | Actor | Priority |
|----|----------|-------|----------|
| UC-060 | View flagged reviews | Admin | P1 - High |
| UC-061 | View flagged discussions | Admin | P1 - High |
| UC-062 | Delete inappropriate review | Admin | P0 - Critical |
| UC-063 | Delete inappropriate discussion | Admin | P0 - Critical |
| UC-064 | Warn user | Admin | P1 - High |
| UC-065 | Suspend user | Admin | P1 - High |
| UC-066 | Ban user | Admin | P1 - High |
| UC-067 | View all users | Admin | P1 - High |
| UC-068 | Search users | Admin | P1 - High |

### Platform Administration (Admin)

| ID | Use Case | Actor | Priority |
|----|----------|-------|----------|
| UC-070 | View admin dashboard | Admin | P0 - Critical |
| UC-071 | View platform statistics | Admin | P0 - Critical |
| UC-072 | Access admin console | Admin | P0 - Critical |
| UC-073 | Log out of admin | Admin | P0 - Critical |

---

## 4. Detailed Use Case Specifications

---

### UC-001: Register as New User

**Actor:** Guest  
**Goal:** Create an account to access full platform features  
**Priority:** P0 - Critical  

**Pre-conditions:**
- User has a valid email address
- User is not currently logged in

**Basic Flow:**
1. User clicks "Register" button
2. System displays registration form
3. User enters: display name, email, password
4. User accepts terms of service
5. User clicks "Create Account"
6. System validates input format
7. System creates user record
8. System sends verification email
9. System displays "Check your email" message
10. User clicks verification link in email
11. System confirms email verification
12. System logs user in automatically

**Alternative Flows:**

*A1: Email already exists*
1. System displays "An account with this email already exists"
2. System suggests "Log in instead"
3. User proceeds to UC-002

*A2: Invalid input*
1. System displays specific validation errors
2. User corrects errors
3. User resubmits

**Post-conditions:**
- User account is created
- User email is verified
- User session is active
- User can access unlimited recipes

**Business Rules:**
- Password must be minimum 8 characters
- Display name must be 2-50 characters
- Email must be valid format
- One account per email address

---

### UC-002: Log Into Account

**Actor:** Registered User  
**Goal:** Access existing account  
**Priority:** P0 - Critical  

**Pre-conditions:**
- User has a registered account
- User is not currently logged in

**Basic Flow:**
1. User clicks "Log In" button
2. System displays login form
3. User enters email and password
4. User clicks "Log In"
5. System validates credentials
6. System creates authenticated session
7. System redirects to home page
8. System displays user name in header

**Alternative Flows:**

*A1: Invalid credentials*
1. System displays "Invalid email or password"
2. User re-enters credentials
3. Return to step 4

*A2: Email not verified*
1. System displays "Please verify your email first"
2. System offers to resend verification email
3. User verifies email (UC-005)
4. User logs in

**Post-conditions:**
- User session is active
- User has full registered access

---

### UC-010: Browse Recipe Wall

**Actor:** All  
**Goal:** Discover and explore community recipes  
**Priority:** P0 - Critical  

**Pre-conditions:**
- None

**Basic Flow:**
1. User navigates to recipe wall
2. System displays grid of recipe cards
3. User scrolls through recipes
4. System loads more recipes on scroll (pagination)
5. User can click any recipe card to view details

**Alternative Flows:**

*A1: Empty state*
1. System displays "No recipes yet"
2. System encourages submission with CTA

**Post-conditions:**
- User has viewed available recipes

**Business Rules:**
- Recipe cards show: image, title, baker name, style badge, star count, time posted
- Sponsored recipes appear mixed in feed with subtle visual distinction
- Maximum 24 recipes displayed initially
- Load 12 more on scroll

---

### UC-011: Search Recipes

**Actor:** All  
**Goal:** Find specific recipes quickly  
**Priority:** P0 - Critical  

**Pre-conditions:**
- None

**Basic Flow:**
1. User enters search term in search bar
2. User presses Enter or clicks search icon
3. System searches recipe titles, stories, and baker names
4. System displays matching results
5. User clicks a result to view full recipe

**Post-conditions:**
- User has found matching recipes or empty state

**Business Rules:**
- Minimum 2 characters to search
- Search results ranked by relevance
- Show result count

---

### UC-012: Filter Recipes by Style

**Actor:** All  
**Goal:** View recipes of a specific bread type  
**Priority:** P0 - Critical  

**Basic Flow:**
1. User clicks filter button or style tag
2. System displays available styles
3. User selects one or more styles
4. System filters recipe wall
5. System displays only matching recipes

**Post-conditions:**
- User sees filtered recipe list

**Business Rules:**
- Available styles: Sourdough, Baguette, Focaccia, Rye, Milk Bread, Ciabatta, Other
- Multiple filters use AND logic
- Clear filters option available

---

### UC-014: Submit New Recipe

**Actor:** Guest, Registered User  
**Goal:** Share a recipe with the community  
**Priority:** P0 - Critical  

**Pre-conditions:**
- User is logged in OR is a guest with remaining quota

**Basic Flow:**
1. User clicks "Share Recipe" button
2. System displays recipe submission form
3. User fills required fields:
   - Baker name / Display name
   - Recipe title
   - Recipe text
   - Bake story
   - Bread style
   - Hydration percentage
4. User optionally uploads image
5. User clicks "Submit Recipe"
6. System validates all required fields
7. System saves recipe to database
8. System displays success message
9. System redirects to new recipe page

**Alternative Flows:**

*A1: Guest at limit*
1. System displays "You've shared 3 recipes as a guest"
2. System shows "Register to share more" CTA
3. User clicks CTA and proceeds to UC-001

*A2: Validation error*
1. System highlights missing/invalid fields
2. User corrects errors
3. User resubmits

*A3: Image upload*
1. User selects image file
2. System validates file type (JPEG/PNG/WebP)
3. System validates file size (max 5MB)
4. System uploads image to storage
5. System saves image URL with recipe

**Post-conditions:**
- Recipe is saved to database
- Recipe appears in recipe wall
- User sees confirmation

**Business Rules:**
- Guest can submit maximum 3 recipes
- Registered users have unlimited submissions
- Image is optional but recommended
- Recipe must have all required fields

---

### UC-020: Star a Recipe

**Actor:** Guest, Registered User  
**Goal:** Show appreciation for a recipe  
**Priority:** P0 - Critical  

**Pre-conditions:**
- None (anonymous star allowed for guests)

**Basic Flow:**
1. User views a recipe
2. User clicks star icon
3. System records star
4. System updates star count
5. Star icon changes to filled state
6. System confirms with brief animation

**Alternative Flows:**

*A1: Guest starrng*
1. System records star with guest token
2. No user association stored

*A2: Registered user starring*
1. System records star with user ID
2. Star appears in user's star list

*A3: Recipe already starred*
1. System unstars the recipe
2. System decrements count
3. Star icon returns to empty state

**Post-conditions:**
- Recipe star count updated
- User's star recorded (if registered)

**Business Rules:**
- One star per user per recipe
- Guest stars tracked via session token
- Stars are public (count visible to all)
- Cannot star own recipe

---

### UC-030: Write Recipe Review

**Actor:** Registered User  
**Goal:** Share detailed feedback on a recipe  
**Priority:** P0 - Critical  

**Pre-conditions:**
- User is logged in
- User has not already reviewed this recipe

**Basic Flow:**
1. User views a recipe
2. User scrolls to review section
3. User clicks "Write Review"
4. System displays review form
5. User selects star rating (1-5)
6. User writes review text (minimum 20 characters)
7. User optionally adds photo
8. User clicks "Submit Review"
9. System validates input
10. System saves review
11. System displays review on recipe page

**Alternative Flows:**

*A1: User already reviewed*
1. System shows user's existing review
2. System offers to edit or delete

*A2: Guest attempting to review*
1. System displays "Please register to write reviews"
2. System offers registration CTA

**Post-conditions:**
- Review is saved and displayed
- Recipe review count updated
- User profile shows review

**Business Rules:**
- One review per user per recipe
- Minimum 20 characters, maximum 2000 characters
- Rating required (1-5 stars)
- Optional photo upload (max 2MB)

---

### UC-031: Edit Own Review

**Actor:** Registered User  
**Goal:** Update previously submitted review  
**Priority:** P1 - High  

**Pre-conditions:**
- User is logged in
- User has existing review on this recipe

**Basic Flow:**
1. User views own review
2. User clicks "Edit" button
3. System displays pre-filled edit form
4. User modifies rating and/or text
5. User clicks "Save Changes"
6. System validates input
7. System updates review
8. System displays updated review

**Post-conditions:**
- Review is updated
- Update timestamp recorded

---

### UC-033: Start Recipe Discussion Thread

**Actor:** Registered User  
**Goal:** Ask questions or share thoughts about a recipe  
**Priority:** P0 - Critical  

**Pre-conditions:**
- User is logged in

**Basic Flow:**
1. User views a recipe
2. User clicks "Discussion" tab
3. System displays discussion threads
4. User clicks "New Discussion"
5. User enters discussion title
6. User enters discussion text
7. User clicks "Post"
8. System validates input
9. System creates discussion thread
10. System displays new thread

**Post-conditions:**
- Discussion thread created
- Appears in recipe discussions

---

### UC-034: Reply to Discussion

**Actor:** Registered User  
**Goal:** Contribute to an existing discussion  
**Priority:** P0 - Critical  

**Basic Flow:**
1. User views discussion thread
2. User clicks "Reply"
3. System displays reply form
4. User writes reply
5. User clicks "Post Reply"
6. System saves reply
7. System displays reply in thread

**Post-conditions:**
- Reply is saved
- Thread shows new reply

---

### UC-050: Add New Sponsor

**Actor:** Admin  
**Goal:** Register a new sponsor in the system  
**Priority:** P1 - High  

**Pre-conditions:**
- Admin is logged into admin console

**Basic Flow:**
1. Admin navigates to Sponsor Management
2. Admin clicks "Add Sponsor"
3. System displays sponsor form
4. Admin enters: name, tier, website, contact email
5. Admin uploads logo image
6. Admin clicks "Save"
7. System validates input
8. System creates sponsor record
9. System uploads logo to storage
10. System displays success message
11. Sponsor appears in sponsor list

**Post-conditions:**
- Sponsor is created
- Sponsor can be assigned to recipes

---

### UC-060: View Flagged Reviews

**Actor:** Admin  
**Goal:** Identify content requiring moderation  
**Priority:** P1 - High  

**Basic Flow:**
1. Admin views admin dashboard
2. Admin clicks "Flagged Content"
3. System displays list of flagged reviews
4. Admin reviews each item
5. Admin takes appropriate action

**Post-conditions:**
- Admin has reviewed flagged content

---

### UC-062: Delete Inappropriate Review

**Actor:** Admin  
**Goal:** Remove content violating community guidelines  
**Priority:** P0 - Critical  

**Basic Flow:**
1. Admin views flagged review
2. Admin clicks "Delete"
3. System displays confirmation dialog
4. Admin confirms deletion
5. System removes review
6. System notifies author (optional)
7. System logs action

**Post-conditions:**
- Review is deleted
- Action is logged

---

### UC-070: View Admin Dashboard

**Actor:** Admin  
**Goal:** Access platform overview and statistics  
**Priority:** P0 - Critical  

**Basic Flow:**
1. Admin navigates to /admin
2. System validates admin authentication
3. System displays dashboard
4. Dashboard shows:
   - Total recipes count
   - Total users count
   - Total reviews count
   - Daily active users
   - Flagged content count
   - Recent activity feed

**Post-conditions:**
- Admin has access to platform metrics

---

## 5. Guest User Flows

### Guest Complete Journey

```
1. Visit Site (UC-010 Browse)
   ↓
2. View Recipe Details (UC-013)
   ↓
3. Star Recipe (UC-020) → Prompted if limit reached
   ↓
4. Submit Recipe (UC-014) × 3
   ↓
5. Guest Limit Reached
   ↓
6. Register (UC-001)
   ↓
7. Log In (UC-002)
   ↓
8. Access Full Features (Reviews, Discussions)
```

### Guest Recipe Submission Flow

1. Guest fills recipe form
2. System checks guest recipe count (localStorage)
3. If count < 3: Allow submission
4. Recipe saved with guest token
5. Guest count incremented
6. Display success message with "Register" CTA
7. If count = 3: Show limit reached message
8. Display registration CTA
9. On register click: UC-001

---

## 6. Registered User Flows

### Registered User Journey

```
1. Register (UC-001)
   ↓
2. Verify Email (UC-005)
   ↓
3. Log In (UC-002)
   ↓
4. Submit Recipes (UC-014) - unlimited
   ↓
5. Star Recipes (UC-020)
   ↓
6. Write Reviews (UC-030)
   ↓
7. Participate in Discussions (UC-033, UC-034)
   ↓
8. View Profile (UC-040)
```

### Review and Discussion Flow

1. User views recipe page
2. User scrolls to reviews section
3. User reads existing reviews
4. User clicks "Write Review"
5. User submits rating and text (UC-030)
6. User switches to "Discussions" tab
7. User views discussion threads
8. User clicks "New Discussion"
9. User creates discussion (UC-033)
10. Other users reply (UC-034)
11. User receives notification of replies (future feature)

---

## 7. Admin Flows

### Content Moderation Flow

```
1. Log into Admin Console (UC-070)
   ↓
2. View Dashboard Stats
   ↓
3. Check Flagged Content (UC-060, UC-061)
   ↓
4. Review Flagged Item
   ↓
5. Decide Action:
   ├── Approve (not inappropriate)
   ├── Delete (UC-062, UC-063)
   ├── Warn User (UC-064)
   └── Ban User (UC-066)
   ↓
6. Log Action
   ↓
7. Continue Moderating
```

### Sponsor Management Flow

```
1. Navigate to Sponsor Management (UC-050)
   ↓
2. View Current Sponsors
   ↓
3. Add New Sponsor OR Edit Existing (UC-051)
   ↓
4. Set Sponsor Tier (UC-052)
   ↓
5. Upload Logo
   ↓
6. Activate Sponsor (UC-053)
   ↓
7. Sponsor Appears in Rotation
```

---

## 8. Business Rules Summary

### Recipe Rules
- Guest: Maximum 3 recipes
- Registered: Unlimited recipes
- Recipe title: 5-100 characters
- Recipe text: 10-5000 characters
- Story: 10-2000 characters
- Image: JPEG/PNG/WebP, max 5MB
- Hydration: 45-110%
- Style: One selection required

### Review Rules
- One review per user per recipe
- Rating: 1-5 stars (required)
- Text: 20-2000 characters
- Optional photo: max 2MB
- Edit allowed anytime

### Discussion Rules
- Text: 10-2000 characters
- Threaded replies (max 3 levels deep)
- Edit own content anytime
- Delete own content anytime

### Star Rules
- One star per user per recipe
- Can star and unstar freely
- Cannot star own recipe
- Guest stars via session token
- Count is public

### Sponsor Rules
- Three tiers: Bronze, Silver, Gold
- Bronze: 1 featured recipe/week
- Silver: 3 featured recipes/week
- Gold: Hero spotlight + homepage banner
- Sponsored cards marked subtly (gold border)
- Maximum 2 sponsored items above fold

### Admin Rules
- Admin access requires authenticated session with admin role
- All moderation actions are logged
- User notifications for bans (recommended)
- Two-factor authentication recommended

---

## 9. Error Handling

### User Errors

| Error | Handling |
|-------|----------|
| Invalid form input | Display inline error message |
| Duplicate email | Show "Email already exists" |
| Wrong password | Show "Invalid credentials" |
| Session expired | Redirect to login |
| Network error | Show retry option |
| File too large | Show size limit message |
| Invalid file type | Show accepted types message |

### System Errors

| Error | Handling |
|-------|----------|
| Database unavailable | Show maintenance message |
| Storage unavailable | Allow text-only submission |
| Email service failure | Queue for retry, notify admin |
| Rate limit exceeded | Show cooldown message |

---

## 10. Non-Functional Requirements

### Performance
- Page load: < 3 seconds
- API response: < 500ms
- Recipe wall pagination: 24 initial, 12 per load
- Search results: < 1 second

### Security
- Password hashing: bcrypt
- Session tokens: HTTP-only, secure cookies
- CSRF protection on all forms
- Input sanitization for XSS prevention
- Rate limiting on auth endpoints

### Accessibility
- WCAG 2.1 AA compliance
- Keyboard navigation
- Screen reader support
- Focus indicators
- Alt text for images

### Scalability
- Support 10,000 registered users
- Support 50,000 recipes
- Support 100,000 reviews
- CDN for static assets

---

## 11. Acceptance Criteria Checklist

### Guest Features
- [ ] Can browse recipe wall without login
- [ ] Can search and filter recipes
- [ ] Can submit up to 3 recipes
- [ ] Recipe submission shows guest token
- [ ] Cannot write reviews
- [ ] Cannot participate in discussions
- [ ] Cannot star after reaching limit
- [ ] Registration prompt shown at limit

### Registered User Features
- [ ] Can register with email verification
- [ ] Can log in with valid credentials
- [ ] Cannot log in with wrong credentials
- [ ] Can submit unlimited recipes
- [ ] Can edit own recipes
- [ ] Can delete own recipes
- [ ] Can write one review per recipe
- [ ] Can edit/delete own reviews
- [ ] Can start discussions
- [ ] Can reply to discussions
- [ ] Can star/unstar recipes
- [ ] Can view profile

### Admin Features
- [ ] Can access admin dashboard
- [ ] Can view flagged content
- [ ] Can delete inappropriate reviews
- [ ] Can delete inappropriate discussions
- [ ] Can add sponsors
- [ ] Can edit sponsor details
- [ ] Can set sponsor tier
- [ ] Can activate/deactivate sponsors
- [ ] Can view user list
- [ ] Can search users
- [ ] Can warn users
- [ ] Can ban users

### Sponsor Features
- [ ] Sponsor cards appear in recipe wall
- [ ] Gold border shows on sponsored cards
- [ ] Sponsor badge displays
- [ ] Tiers affect display frequency
- [ ] Sponsors appear in rotation

---

## 12. Future Use Cases (Out of Scope for v1)

| ID | Use Case | Notes |
|----|----------|-------|
| UC-080 | Social login (Google) | Phase 2 |
| UC-081 | Email notifications | Phase 2 |
| UC-082 | @mentions | Phase 2 |
| UC-083 | Follow bakers | Phase 2 |
| UC-084 | Recipe collections | Phase 2 |
| UC-085 | Shopping list generator | Phase 2 |
| UC-086 | Print recipe | Phase 2 |
| UC-087 | Recipe scaling calculator | Phase 2 |
| UC-088 | Mobile app | Future |
| UC-089 | Subscription tiers | Future |

---

*End of Use Case Specification*