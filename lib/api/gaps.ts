// Tout ce que l'API ne fournit pas encore, affiché dans les DevMarks.

export const API_GAPS = {
  catalog: {
    creatorUsername:
      "creator name: read from the creator's social profile. This creator has none (the social API doesn't create profiles at sign-up), so the start of their id is shown",
    securityReview:
      "review steps and duration hardcoded in SECURITY_REVIEW: the front doesn't call the security service, only the review_status kept by the marketplace is real",
    permissions:
      "permissions: read from the manifest of the latest version (manifest_json, else manifest_toml). This version declares none, or no version was published",
  },
  analytics: {
    installs:
      "installs per day: the marketplace only exposes downloads_count (all-time total), the history is generated",
    reviews:
      "reviews per day: no review history route in the marketplace API, the history is generated",
    errors:
      "error reports: no error reporting route in the API, they are generated",
  },
  publish: {
    readme:
      "README and description: no route updates an existing agent (only POST /agents sets them), a new version leaves them as they were",
    tags: "tags: POST /agents has no tags field, they are only kept in the manifest of the version",
    username:
      "username: the auth API has no GET /me route, it is read at sign-in. Sign in again to see it",
  },
  account: {
    identity:
      "username, first and last name: the auth API has no route to read (GET /me) or change them, they are read at sign-in",
    profileMissing:
      "public profile: PATCH /profiles/me answers 404 because the social API never creates the profile (there is a CreateProfileRequest DTO but no route, and sign-up doesn't create it)",
    delete:
      "account deletion: DELETE /auth/account calls POST /internal/creators/{id}/account-deleted on the marketplace and DELETE /internal/users/{id} on the social API, which don't exist: it always fails with 502 and nothing is deleted",
    oauth:
      "OAuth: GET /oauth/{provider}/start, /oauth/{provider}/callback, POST /oauth/exchange and /oauth/complete don't exist in the auth API yet",
    availability:
      "GET /auth/availability didn't answer: a taken email or username is only caught on submit (409)",
  },
  social: {
    pinnedAgents:
      "pinned agents: no GET/PUT /profiles/{userId}/pinned-agents route, your pins are kept in this browser's localStorage and only you see them",
    follows:
      "follows: no follow route in the social API (followers_count and following_count are read-only), your follows are kept in this browser's localStorage and only you see them",
    author:
      "author: read from their social profile. This person has none (the social API doesn't create profiles at sign-up), so the start of their id is shown",
    profile:
      "profile: this person has no social profile (the social API doesn't create one at sign-up), only the start of their id is known",
    likedPosts:
      "liked posts: no GET /users/{id}/likes route in the social API, they are picked from your feed (your posts, followed and recommended creators)",
    demoPosts:
      "demo posts: the social API is unreachable (SOCIAL_API_URL), nothing here is stored and likes stay in this tab",
    agentDiscussions:
      "agent discussions: no GET /posts?tag= route in the social API, they are gathered from the posts of catalog creators and people you follow",
    notifications:
      "notifications: the social API only emits comment notifications (on your posts and replies to your comments). Likes, follows, reviews and new versions aren't emitted",
    landingFeed:
      "hardcoded posts: the social API has no public feed (every read needs a session and there is no global feed route)",
  },
} as const
