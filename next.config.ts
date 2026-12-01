// Configuration Next.js : redirections des anciennes URLs.

import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  redirects() {
    return [
      { source: "/profile", destination: "/me", permanent: true },
      { source: "/profile/:path*", destination: "/me/:path*", permanent: true },
      { source: "/log-in", destination: "/login", permanent: true },
      { source: "/sign-in", destination: "/register", permanent: true },
      {
        source: "/creators",
        destination: "/marketplace/creators",
        permanent: true,
      },
    ]
  },
}

export default nextConfig
