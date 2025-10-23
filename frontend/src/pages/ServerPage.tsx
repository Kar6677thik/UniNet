import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CalendarRange, MessageCircle, Users } from 'lucide-react'
import api from '../services/api'
import type { PostResponse, ServerResponse } from '../types/api'

type ComposerState = {
  title: string
  content: string
  submitting: boolean
  error: string | null
}

export default function ServerPage() {
  const { communitySlug, serverSlug } = useParams<{ communitySlug: string; serverSlug: string }>()
  const [server, setServer] = useState<ServerResponse | null>(null)
  const [posts, setPosts] = useState<PostResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [composer, setComposer] = useState<ComposerState>({
    title: '',
    content: '',
    submitting: false,
    error: null,
  })

  useEffect(() => {
    if (!communitySlug || !serverSlug) {
      setError('Server not specified.')
      setLoading(false)
      return
    }
    void fetchData(communitySlug, serverSlug)
  }, [communitySlug, serverSlug])

  const fetchData = async (community: string, serverCode: string) => {
    try {
      setLoading(true)
      setError(null)
      const [serverRes, postsRes] = await Promise.all([
        api.get<ServerResponse>(`/communities/${community}/servers/${serverCode}`),
        api.get<PostResponse[]>(`/posts/communities/${community}/servers/${serverCode}`),
      ])
      setServer(serverRes.data)
      setPosts(postsRes.data)
    } catch (err) {
      setError('Unable to load this server right now. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const upcomingSessions = useMemo(() => {
    return posts.slice(0, 3).map((post) => ({
      id: post.id,
      title: post.title,
      date: new Date(post.createdAt).toLocaleString(),
      host: post.authorDisplayName ?? 'Community host',
    }))
  }, [posts])

  const handleComposerChange = (field: keyof ComposerState, value: string | boolean | null) => {
    setComposer((prev) => ({
      ...prev,
      [field]: value,
      error: field === 'title' || field === 'content' ? null : prev.error,
    }))
  }

  const handleSubmit = async () => {
    if (!communitySlug || !serverSlug) return
    if (!composer.title.trim() || !composer.content.trim()) {
      setComposer((prev) => ({ ...prev, error: 'Both title and content are required.' }))
      return
    }
    try {
      setComposer((prev) => ({ ...prev, submitting: true, error: null }))
      const response = await api.post<PostResponse>(
        `/posts/communities/${communitySlug}/servers/${serverSlug}`,
        {
          title: composer.title.trim(),
          content: composer.content.trim(),
        }
      )
      setPosts((prev) => [response.data, ...prev])
      setComposer({ title: '', content: '', submitting: false, error: null })
    } catch (err) {
      setComposer((prev) => ({
        ...prev,
        submitting: false,
        error: 'Unable to post in this server. Please try again.',
      }))
    }
  }

  if (!communitySlug || !serverSlug) {
    return (
      <div className="panel">
        <div className="auth-error">Server path invalid.</div>
      </div>
    )
  }

  return (
    <div className="card-grid">
      <div className="panel">
        <div className="panel-header">
          <div>
            <div className="panel-title">#{server?.name ?? serverSlug}</div>
            <div className="muted">
              {server?.description ?? 'Keep discussions focused and respectful within your community.'}
            </div>
            <div className="muted" style={{ marginTop: '6px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <span className="status-pill">
                <Users size={14} /> {server?.memberCount ?? 0} members
              </span>
              <Link to={`/communities/${communitySlug}`} className="pill" style={{ textDecoration: 'none' }}>
                View community
              </Link>
            </div>
          </div>
          <div className="badge">
            <MessageCircle size={14} /> Live
          </div>
        </div>

        <div className="composer" style={{ marginBottom: '24px' }}>
          <input
            className="composer-input"
            placeholder="Add a title for your update"
            value={composer.title}
            onChange={(event) => handleComposerChange('title', event.target.value)}
            disabled={composer.submitting}
          />
          <textarea
            placeholder={`Share something with #${serverSlug}`}
            value={composer.content}
            onChange={(event) => handleComposerChange('content', event.target.value)}
            disabled={composer.submitting}
          />
          {composer.error && <div className="auth-error">{composer.error}</div>}
          <div className="composer-footer">
            <div className="pill-group">
              <span className="pill">#Update</span>
              <span className="pill">#Help</span>
            </div>
            <button className="button-primary" type="button" onClick={handleSubmit} disabled={composer.submitting}>
              {composer.submitting ? 'Posting…' : 'Post to server'}
            </button>
          </div>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <div className="feed">
          {loading ? (
            <div className="muted">Loading server conversations…</div>
          ) : posts.length === 0 ? (
            <div className="muted">No messages yet. Start the conversation!</div>
          ) : (
            posts.map((post) => (
              <div key={post.id} className="post-card">
                <div className="post-header">
                  <div className="avatar small">{post.authorDisplayName?.charAt(0) ?? 'U'}</div>
                  <div>
                    <div className="panel-title">{post.title}</div>
                    <div className="post-meta">
                      {post.authorDisplayName ?? 'Anonymous'} · {new Date(post.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
                <p className="muted">{post.content}</p>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">Upcoming sessions</div>
          <div className="muted">Stay synced with scheduled discussions</div>
        </div>
        <div className="feed">
          {upcomingSessions.length === 0 ? (
            <div className="muted">No scheduled sessions. Check back later.</div>
          ) : (
            upcomingSessions.map((session) => (
              <div key={session.id} className="post-card">
                <div className="post-header">
                  <div className="avatar small">{session.title.charAt(0)}</div>
                  <div>
                    <div className="panel-title">{session.title}</div>
                    <div className="post-meta">
                      <CalendarRange size={14} /> {session.date}
                    </div>
                  </div>
                </div>
                <div className="muted">Hosted by {session.host}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
