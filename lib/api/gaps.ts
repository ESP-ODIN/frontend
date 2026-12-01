// Tout ce que l'API ne fournit pas encore, affiché dans les DevMarks.

export const API_GAPS = {
  catalog: {
    creatorUsername:
      "creator username: the API only returns creator_id, the start of the id is shown instead",
    secure: "secure: not in the API yet, published agents default to true",
    featured: "featured: not in the API, every agent counts as featured",
    tags: "tags: no tags column in the DB",
    version:
      "version: agent_version exists in the DB but no endpoint exposes it",
    changelog:
      "changelog: agent_version exists in the DB but no endpoint exposes it",
    counters: "saves and version are not in the API",
    saves: "saves are not in the API",
    permissions: "permissions: manifest_toml isn't exposed by the API",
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
    likes:
      "likes per day: the API has no likes yet (they are stored in localStorage), history is generated",
    errors: "error reports: no error reporting endpoint in the API",
  },
  publish: {
    version:
      "version: not in POST /catalog/agents (agent_version table exists but no route writes it)",
    tags: "tags: not in POST /catalog/agents, not sent",
    changelog:
      "changelog: not in POST /catalog/agents (agent_version.changelog has no write route)",
    entrypoint: "run.entrypoint: not in POST /catalog/agents, not sent",
    args: "run.args: not in POST /catalog/agents, not sent",
    permissions:
      "permissions: not in POST /catalog/agents, nothing in this step is sent",
    manifest:
      "manifest: not stored, only name, category, type, runtime, description and README are sent",
    repository:
      "repository link and manifest source: not in POST /catalog/agents (agent_version.repo_link has no write route)",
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
      "comments: no comment route in the social API (threads belong to the forum ticket ODIN-58)",
    reactions:
      "emoji reactions: yours are stored in this browser's localStorage, other people's are faked on demo posts only. The social API has no reactions route, so nobody else sees them",
    savedPosts:
      "saved posts: stored in this browser's localStorage, no bookmark route in the social API",
    likedPosts:
      "liked posts: no GET /users/{id}/likes route in the social API, they are picked from your feed (your posts, followed and recommended creators)",
    demoPosts:
      "demo posts: the social API is unreachable (SOCIAL_API_URL), nothing here is stored and likes stay in this tab",
    agentDiscussions:
      "agent discussions: no GET /posts?tag= route in the social API, they are gathered from the posts of catalog creators and people you follow",
    landingFeed: "hardcoded feed posts, not the social API",
  },
} as const
