export type CommunityResponse = {
  id: string
  slug: string
  name: string
  description: string | null
  coverImageUrl: string | null
  memberCount: number
  serverCount: number
}

export type ServerSummary = {
  id: string
  name: string
  slug: string
  description: string | null
  memberCount: number
}

export type ServerResponse = {
  id: string
  name: string
  slug: string
  description: string | null
  accentColor: string | null
  communitySlug: string | null
  createdAt: string | null
  memberCount: number
}

export type PostResponse = {
  id: string
  title: string
  content: string
  createdAt: string
  authorId: string | null
  authorDisplayName: string | null
  communitySlug: string | null
  serverSlug: string | null
}
