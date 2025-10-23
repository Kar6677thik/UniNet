import { useEffect, useMemo, useState } from 'react'
import { BadgeCheck, Mail, MapPin, Trophy } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import type { PostResponse } from '../types/api'

type ProfileSummary = {
  displayName: string
  email: string
  location: string
  communities: string[]
  achievements: { id: string; title: string; description: string }[]
}

export default function ProfilePage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<ProfileSummary | null>(null)
  const [posts, setPosts] = useState<PostResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user?.userId) {
      setError('You need to sign in to view your profile.')
      setLoading(false)
      return
    }
    void (async () => {
      try {
        setLoading(true)
        setError(null)
        const [postsRes] = await Promise.all([
          api.get<PostResponse[]>(`/posts/author/${user.userId}`),
        ])
        setPosts(postsRes.data)
        setProfile({
          displayName: user.displayName ?? 'UniNet Student',
          email: `${user.displayName?.split(' ').join('.').toLowerCase() ?? 'student'}@iare.ac.in`,
          location: 'Hyderabad, Telangana',
          communities: Array.from(new Set(postsRes.data.map((post) => post.communitySlug).filter(Boolean))) as string[],
          achievements: postsRes.data.slice(0, 3).map((post) => ({
            id: post.id,
            title: post.title,
            description: post.content.slice(0, 80).concat(post.content.length > 80 ? '…' : ''),
          })),
        })
      } catch {
        setError('Unable to load your profile right now. Please try again later.')
      } finally {
        setLoading(false)
      }
    })()
  }, [user?.displayName, user?.userId])

  const involvement = useMemo(() => profile?.communities ?? [], [profile])

  return (
    <div className="card-grid">
      <section className="panel profile-header">
        <div className="profile-avatar">{profile?.displayName?.charAt(0).toUpperCase() ?? 'U'}</div>
        <div>
          <h1 className="panel-title">{profile?.displayName ?? 'UniNet Student'}</h1>
          <div className="profile-meta">
            <span><BadgeCheck size={16} /> Verified student</span>
            <span><Mail size={16} /> {profile?.email ?? 'unknown@iare.ac.in'}</span>
            <span><MapPin size={16} /> {profile?.location ?? 'Campus'}</span>
          </div>
        </div>
      </section>

      {error && (
        <section className="panel">
          <div className="auth-error">{error}</div>
        </section>
      )}

      <section className="panel">
        <div className="panel-header">
          <div className="panel-title">Campus presence</div>
          <div className="muted">Where you collaborate the most</div>
        </div>
        <div className="grid-three">
          {loading ? (
            <div className="muted">Gathering your community footprint…</div>
          ) : involvement.length === 0 ? (
            <div className="muted">Join a community to build your presence.</div>
          ) : (
            involvement.map((item) => (
              <div key={item} className="card-glass">
                <div className="panel-title small">{item}</div>
                <div className="muted">Active collaborator</div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div className="panel-title">Achievements</div>
          <div className="badge">
            <Trophy size={14} /> Spotlight
          </div>
        </div>
        <div className="feed">
          {loading ? (
            <div className="muted">Looking up your highlights…</div>
          ) : profile?.achievements.length ? (
            profile.achievements.map((achievement) => (
              <article key={achievement.id} className="post-card">
                <div className="panel-title small">{achievement.title}</div>
                <div className="muted">{achievement.description}</div>
              </article>
            ))
          ) : (
            <div className="muted">Share more to fill your spotlight!</div>
          )}
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div className="panel-title">Recent contributions</div>
          <div className="muted">Your latest conversations</div>
        </div>
        <div className="feed">
          {loading ? (
            <div className="muted">Loading your posts…</div>
          ) : posts.length === 0 ? (
            <div className="muted">No posts yet. Jump into a server or community to get started.</div>
          ) : (
            posts.map((post) => (
              <article key={post.id} className="post-card">
                <div className="panel-title small">{post.title}</div>
                <div className="post-meta">
                  {post.communitySlug ? `Community: ${post.communitySlug}` : 'Campus feed'} · {new Date(post.createdAt).toLocaleString()}
                </div>
                <p className="muted">{post.content}</p>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  )
}
