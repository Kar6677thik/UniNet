import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Award, Users, Video } from 'lucide-react'
import api from '../services/api'
import type { CommunityResponse, PostResponse, ServerSummary } from '../types/api'

export default function ClubPage() {
  const { communitySlug } = useParams<{ communitySlug: string }>()
  const [community, setCommunity] = useState<CommunityResponse | null>(null)
  const [servers, setServers] = useState<ServerSummary[]>([])
  const [posts, setPosts] = useState<PostResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!communitySlug) {
      setError('Community not specified.')
      setLoading(false)
      return
    }
    void fetchData(communitySlug)
  }, [communitySlug])

  const fetchData = async (slug: string) => {
    try {
      setLoading(true)
      setError(null)
      const [communityRes, serverRes, postsRes] = await Promise.all([
        api.get<CommunityResponse>(`/communities/${slug}`),
        api.get<ServerSummary[]>(`/communities/${slug}/servers`),
        api.get<PostResponse[]>(`/posts/communities/${slug}`),
      ])
      setCommunity(communityRes.data)
      setServers(serverRes.data)
      setPosts(postsRes.data)
    } catch {
      setError('Unable to load community details. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const highlights = useMemo(() => posts.slice(0, 4), [posts])
  const mediaSpotlight = useMemo(() => posts.slice(0, 3), [posts])

  if (!communitySlug) {
    return (
      <div className="panel">
        <div className="auth-error">Community path invalid.</div>
      </div>
    )
  }

  return (
    <div className="card-grid">
      <header className="panel">
        <div className="panel-header">
          <div>
            <div className="panel-title">{community?.name.toUpperCase() ?? communitySlug.toUpperCase()}</div>
            <div className="muted">
              {community?.description ?? 'Collaborate on themed challenges, share research, and present at demo days.'}
            </div>
          </div>
          <div className="badge">
            <Users size={14} /> {community?.memberCount ?? 0} members
          </div>
        </div>
        <div className="pill-group">
          {servers.slice(0, 4).map((server) => (
            <Link key={server.id} to={`/communities/${communitySlug}/servers/${server.slug}`} className="pill" style={{ textDecoration: 'none' }}>
              #{server.slug}
            </Link>
          ))}
        </div>
      </header>

      {error && (
        <div className="panel">
          <div className="auth-error">{error}</div>
        </div>
      )}

      <section className="layout-grid">
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Highlights</div>
            <div className="muted">Latest wins from the community</div>
          </div>
          <div className="feed">
            {loading ? (
              <div className="muted">Loading highlights…</div>
            ) : highlights.length === 0 ? (
              <div className="muted">No highlights yet. Share something inspiring!</div>
            ) : (
              highlights.map((highlight) => (
                <article key={highlight.id} className="post-card">
                  <div className="post-header">
                    <div className="avatar small">
                      <Award size={16} />
                    </div>
                    <div>
                      <div className="panel-title small">{highlight.title}</div>
                      <div className="muted">{highlight.authorDisplayName ?? 'UniNet member'} · {new Date(highlight.createdAt).toLocaleString()}</div>
                    </div>
                  </div>
                  <p className="muted">{highlight.content}</p>
                </article>
              ))
            )}
          </div>
        </div>

        <aside className="panel">
          <div className="panel-header">
            <div className="panel-title">Media spotlight</div>
            <div className="muted">Stream highlights and recaps</div>
          </div>
          <div className="feed">
            {loading ? (
              <div className="muted">Loading spotlight…</div>
            ) : mediaSpotlight.length === 0 ? (
              <div className="muted">Upload recordings to spotlight your community.</div>
            ) : (
              mediaSpotlight.map((video) => (
                <div key={video.id} className="post-card">
                  <div className="post-header">
                    <div className="avatar small">
                      <Video size={18} />
                    </div>
                    <div>
                      <div className="panel-title small">{video.title}</div>
                      <div className="muted">Shared by {video.authorDisplayName ?? 'Community member'}</div>
                    </div>
                  </div>
                  <p className="muted">{video.content}</p>
                </div>
              ))
            )}
          </div>
        </aside>
      </section>
    </div>
  )
}
