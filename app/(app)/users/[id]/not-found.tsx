// Page affichée quand la personne n'existe pas.

import { NotFoundScreen } from "@/components/shared/status/not-found-screen"

export default function UserNotFound() {
  return (
    <NotFoundScreen
      eyebrow="Profile not found"
      title={
        <>
          No one <span className="fx-gradient-text">by that id</span>.
        </>
      }
      description="This link doesn't point to a valid profile. Meet the community in the feed."
      lines={[
        { kind: "command", text: "odin user <id>" },
        { kind: "output", text: "looking up the profile…" },
        { kind: "error", text: "invalid user id" },
      ]}
    />
  )
}
