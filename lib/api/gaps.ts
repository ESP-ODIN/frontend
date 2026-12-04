// Tout ce que l'API ne fournit pas encore, affiché dans les DevMarks.

export const API_GAPS = {
  catalog: {
    creatorUsername:
      "creator username: the API only returns creator_id, the start of the id is shown instead",
    securityScore:
      "security score: % of security checks passed by the latest version, not returned by the API yet",
    spotlight:
      "spotlight: boolean per agent chosen by the team, not returned by the API yet (no agent is shown in the spotlight until then)",
    versionHistory:
      "version history: there is only GET /packages/{name}/{version}, no route listing all the versions of an agent, so only the latest one is shown",
    latestVersion:
      "latest version: GET /catalog/agents gives version, size and permissions, GET /packages/{name}/latest gives the changelog, date, manifest and repository. Still missing: the security score",
    saves: "saves are not in the API",
    savedAgents:
      "saved agents: stored in this browser's localStorage, the saves count is not in the API",
    monthlyInstalls: "no monthly installs endpoint in the API",
    submissions:
      "review status: the API has no publication status yet, submissions are kept in this browser's localStorage",
    reviews:
      "reviews: no review route in the marketplace API, they are kept in this browser's localStorage and only you see them",
    securityReview: "review steps and duration hardcoded in SECURITY_REVIEW",
    manifestScan: "manifest scan is faked, no API endpoint",
  },
  analytics: {
    installs:
      "installs per day: the API only exposes downloads_count (all-time total), no history",
    reviews:
      "reviews per day: no reviews history endpoint in the API, the history is generated",
    errors: "error reports: no error reporting endpoint in the API",
  },
  publish: {
    newVersion:
      "new version: POST /catalog/agents/{id}/versions doesn't exist in the marketplace API yet",
    notStored:
      "sent in POST /catalog/agents (version, tags, changelog, repository, manifest_toml with the permissions), but the API doesn't store it yet",
    readme:
      "README: read from raw.githubusercontent.com on the default branch, sent empty if the repo is private or the file is missing",
    username:
      "username: no GET /me route in the auth API, only the JWT email is known",
  },
  account: {
    identity:
      "first name, last name and username: no GET /me route in the auth API, only the JWT (id + email) is read",
    profile:
      "profile update: no PATCH /me route in the auth API, values are kept in this browser's localStorage",
    github:
      "GitHub link: no github_url field in the auth API, it is kept in this browser's localStorage and only you see it",
    email: "email change: no route in the auth API",
    password:
      "password change: no PUT /me/password route in the auth API, the form only validates locally",
    delete:
      "account deletion: no DELETE /me route in the auth API, nothing is deleted",
    oauth:
      "OAuth: GET /oauth/{provider}/start, /oauth/{provider}/callback, POST /oauth/exchange and /oauth/complete don't exist in the auth API yet",
    availability:
      "GET /auth/availability doesn't exist in the auth API (404): a taken email or username is only caught on submit (409)",
  },
  social: {
    pinnedAgents:
      "pinned agents: no GET/PUT /profiles/{userId}/pinned-agents route, your pins are kept in this browser's localStorage and only you see them",
    follows:
      "follows: stored in this browser's localStorage, no follow API yet. Without GET /profiles/{id}/followers and /following, only your own follows are known",
    author:
      "author: the social API only returns author_id, the start of the id is shown",
    comments:
      "comments: no comment route in the social API (ODIN-58), they are kept in this browser's localStorage and only you see them",
    savedPosts:
      "saved posts: stored in this browser's localStorage, no bookmark route in the social API",
    likedPosts:
      "liked posts: no GET /users/{id}/likes route in the social API, they are picked from your feed (your posts, followed and recommended creators)",
    demoPosts:
      "demo posts: the social API is unreachable (SOCIAL_API_URL), nothing here is stored and likes stay in this tab",
    agentDiscussions:
      "agent discussions: no GET /posts?tag= route in the social API, they are gathered from the posts of catalog creators and people you follow",
    notifications:
      "notifications: no GET /notifications route in the social API, they are generated from the catalog and your posts (comment and review ids are fake), and the read state is kept in this browser's localStorage. Expected per item: kind, actor_id, target_type + target_id (post, comment, agent, review), parent_id (the post of a comment), payload (excerpt, rating, version), created_at, read_at",
    landingFeed: "hardcoded feed posts, not the social API",
  },
} as const
