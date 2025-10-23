import { useEffect, useMemo, useState } from 'react'
import { Flame, Heart, MessageCircle, PlusCircle } from 'lucide-react'
import api from '../services/api'
import type { CommunityResponse, PostResponse } from '../types/api'

type ComposerState = {
  communitySlug: string
  title: string
  content: string
  submitting: boolean
  error: string | null
}

type CreateCommunityState = {
  name: string
  description: string
  submitting: boolean
  error: string | null
}

export default function DashboardPage() {
  const [communities, setCommunities] = useState<CommunityResponse[]>([])
  const [posts, setPosts] = useState<PostResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [composer, setComposer] = useState<ComposerState>({
    communitySlug: '',
    title: '',
    content: '',
    submitting: false,
    error: null,
  })
  const [createCommunity, setCreateCommunity] = useState<CreateCommunityState>({
    name: '',
    description: '',
    submitting: false,
    error: null,
  })

  useEffect(() => {
    void fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      const [communityRes, postRes] = await Promise.all([api.get<CommunityResponse[]>('/communities'), api.get<PostResponse[]>('/posts')])
      setCommunities(communityRes.data)
      setPosts(postRes.data)
      setComposer((prev) => ({
        ...prev,
        communitySlug: prev.communitySlug || communityRes.data[0]?.slug || '',
      }))
    } catch {
      setError('Unable to load dashboard data. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const trendingClubs = useMemo(() => {
    return [...communities]
      .sort((a, b) => b.memberCount - a.memberCount)
      .slice(0, 3)
  }, [communities])

  const quickAccess = useMemo(() => {
    if (communities.length === 0) return ['Announcements', 'Hackathons', 'Placements']
    return communities.slice(0, 5).map((community) => community.name)
  }, [communities])

  const handleComposerChange = (field: keyof ComposerState, value: string | boolean | null) => {
    setComposer((prev) => ({
      ...prev,
      [field]: value,
      error: field === 'communitySlug' ? prev.error : null,
    }))
  }

  const handleCreateCommunityChange = (field: keyof CreateCommunityState, value: string) => {
    setCreateCommunity((prev) => ({
      ...prev,
      [field]: value,
      error: field === 'name' ? null : prev.error,
    }))
  }

  const toSlug = (value: string) =>
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')

  const handleCreateCommunity = async () => {
    if (!createCommunity.name.trim()) {
      setCreateCommunity((prev) => ({ ...prev, error: 'Community name is required.' }))
      return
    }

    const slug = toSlug(createCommunity.name) || `community-${Date.now()}`

    try {
      setCreateCommunity((prev) => ({ ...prev, submitting: true, error: null }))
      const response = await api.post<CommunityResponse>('/communities', {
        name: createCommunity.name.trim(),
        slug,
        description: createCommunity.description.trim() || null,
        coverImageUrl: null,
      })

      setCommunities((prev) => [response.data, ...prev])
      setComposer((prev) => ({ ...prev, communitySlug: response.data.slug }))
      setCreateCommunity({ name: '', description: '', submitting: false, error: null })
    } catch {
      setCreateCommunity((prev) => ({
        ...prev,
        submitting: false,
        error: 'Unable to create community. Please try again.',
      }))
    }
  }

  const handleSubmit = async () => {
    if (!composer.communitySlug) {
      setComposer((prev) => ({ ...prev, error: 'Select a community before posting.' }))
      return
    }
    if (!composer.title.trim() || !composer.content.trim()) {
      setComposer((prev) => ({ ...prev, error: 'Title and content are required.' }))
      return
    }
    try {
      setComposer((prev) => ({ ...prev, submitting: true, error: null }))
      const response = await api.post<PostResponse>(
        `/posts/communities/${composer.communitySlug}`,
        {
          title: composer.title.trim(),
          content: composer.content.trim(),
        }
      )
      setPosts((prev) => [response.data, ...prev])
      setComposer((prev) => ({
        ...prev,
        title: '',
        content: '',
        submitting: false,
      }))
    } catch {
      setComposer((prev) => ({
        ...prev,
        submitting: false,
        error: 'Unable to publish the post. Please try again.',
      }))
    }
  }

  return (
    <div className="card-grid">
      <div className="panel">
        <div className="panel-header">
          <div>
            <div className="panel-title">Create a new post</div>
            <div className="muted">Share updates, photos, or event info with your community</div>
          </div>
          <div className="status-pill">
            <PlusCircle size={16} />
            Campus voice
          </div>
        </div>
        <div className="composer">
          <div className="composer-footer" style={{ justifyContent: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
            <label style={{ display: 'grid', gap: '6px', minWidth: '200px' }}>
              <span className="muted">Community</span>
              <select
                value={composer.communitySlug}
                onChange={(event) => handleComposerChange('communitySlug', event.target.value)}
                className="composer-select"
                disabled={loading || communities.length === 0}
              >
                {communities.length === 0 ? (
                  <option value="">No communities available</option>
                ) : (
                  communities.map((community) => (
                    <option key={community.id} value={community.slug}>
                      {community.name}
                    </option>
                  ))
                )}
              </select>
            </label>
          </div>
          <input
            className="composer-input"
            placeholder="Add a concise title"
            value={composer.title}
            onChange={(event) => handleComposerChange('title', event.target.value)}
            disabled={composer.submitting}
          />
          <textarea
            placeholder="What&apos;s happening around campus?"
            value={composer.content}
            onChange={(event) => handleComposerChange('content', event.target.value)}
            disabled={composer.submitting}
          />
          {composer.error && <div className="auth-error">{composer.error}</div>}
          <div className="composer-footer">
            <div className="pill-group">
              <span className="pill">#Announcement</span>
              <span className="pill">#Event</span>
              <span className="pill">#Collaboration</span>
            </div>
            <button className="button-primary" type="button" onClick={handleSubmit} disabled={composer.submitting}>
              {composer.submitting ? 'Publishing...' : 'Publish update'}
            </button>
          </div>
        </div>
      </div>

      {communities.length === 0 && (
        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="panel-title">Create your first community</div>
              <div className="muted">Communities unlock feeds, servers, and collaborative spaces.</div>
            </div>
          </div>
          <div className="composer" style={{ marginTop: '12px' }}>
            <input
              className="composer-input"
              placeholder="Community name"
              value={createCommunity.name}
              onChange={(event) => handleCreateCommunityChange('name', event.target.value)}
              disabled={createCommunity.submitting}
            />
            <textarea
              placeholder="Optional description"
              value={createCommunity.description}
              onChange={(event) => handleCreateCommunityChange('description', event.target.value)}
              disabled={createCommunity.submitting}
            />
            {createCommunity.error && <div className="auth-error">{createCommunity.error}</div>}
            <div className="composer-footer">
              <div />
              <button
                className="button-primary"
                type="button"
                onClick={handleCreateCommunity}
                disabled={createCommunity.submitting}
              >
                {createCommunity.submitting ? 'Creating…' : 'Create community'}
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="panel">
          <div className="auth-error">{error}</div>
        </div>
      )}

      <div className="layout-grid">
        <div className="panel feed">
          {loading ? (
            <div className="muted">Loading your UniNet feed...</div>
          ) : posts.length === 0 ? (
            <div className="muted">No updates yet. Be the first to post!</div>
          ) : (
            posts.map((post) => (
              <article key={post.id} className="post-card">
                <header className="post-header">
                  <div className="avatar small">{post.authorDisplayName?.charAt(0) ?? 'U'}</div>
                  <div>
                    <div className="panel-title">{post.title}</div>
                    <div className="post-meta">
                      {post.authorDisplayName ?? 'Anonymous'} · {post.communitySlug ?? 'Campus'} ·{' '}
                      {new Date(post.createdAt).toLocaleString()}
                    </div>
                  </div>
                </header>
                <p className="muted">{post.content}</p>
                <div className="post-actions">
                  <button className="action-button" type="button">
                    <Heart size={16} /> Cheer
                  </button>
                  <button className="action-button secondary" type="button">
                    <MessageCircle size={16} /> Discuss
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Trending clubs</div>
            <div className="badge">
              <Flame size={14} /> Hot
            </div>
          </div>
          <div className="grid-three">
            {trendingClubs.length === 0 ? (
              <div className="muted">Communities coming soon.</div>
            ) : (
              trendingClubs.map((club) => (
                <div key={club.id} className="card-glass">
                  <div className="panel-title small">{club.name}</div>
                  <div className="muted">{club.memberCount} members</div>
                  <div className="status-pill">{club.serverCount} active servers</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">Jump back in</div>
          <div className="muted">Keep the momentum going</div>
        </div>
        <div className="pill-group">
          {quickAccess.map((item) => (
            <span key={item} className="pill">
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
