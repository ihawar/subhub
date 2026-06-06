import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { User, Config } from '../api';
import {
  ArrowLeft,
  Copy,
  ExternalLink,
  Save,
  Check,
  Globe,
  Loader2,
  FileText,
  UserCheck,
  Edit2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const UserDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { username } = useAuth();
  
  // State
  const [user, setUser] = useState<User | null>(null);
  const [configs, setConfigs] = useState<Config[]>([]);
  const [rawConfigText, setRawConfigText] = useState('');
  
  // Loading & Action states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  
  // Edit User details state
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [editName, setEditName] = useState('');
  const [editNotes, setEditNotes] = useState('');
  
  // Feedback toast states
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const [userData, configsData] = await Promise.all([
        api.getUser(id),
        api.getUserConfigs(id)
      ]);
      setUser(userData);
      setConfigs(configsData);
      
      // Combine configs into one multi-line string
      const rawText = configsData.map((c) => c.uri).join('\n');
      setRawConfigText(rawText);
      
      // Pre-fill editor fields
      setEditName(userData.name);
      setEditNotes(userData.notes || '');
    } catch (err: any) {
      setError(err.message || 'Failed to load user information.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleSaveConfigs = async () => {
    if (!id) return;
    setSaving(true);
    try {
      // Split the text into lines, trim them, and filter out empty lines
      const uriList = rawConfigText
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

      const updatedConfigs = await api.updateUserConfigs(id, uriList);
      setConfigs(updatedConfigs);
      setRawConfigText(updatedConfigs.map((c) => c.uri).join('\n'));
      triggerToast('Configurations saved successfully!');
    } catch (err: any) {
      alert(err.message || 'Failed to save configurations.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateUserDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !editName.trim()) return;
    
    try {
      const updatedUser = await api.updateUser(id, editName, editNotes);
      setUser(updatedUser);
      setIsEditingUser(false);
      triggerToast('User details updated!');
    } catch (err: any) {
      alert(err.message || 'Failed to update user info.');
    }
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    triggerToast(`${label} copied to clipboard!`);
  };

  if (loading) {
    return (
      <div className="dash-layout">
        <aside className="sidebar">
          <div className="brand">
            <Globe className="brand-icon" />
            <span>SubHub</span>
          </div>
        </aside>
        <main className="main-content" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '1rem' }}>
          <Loader2 size={36} className="spin" style={{ color: 'var(--primary)', animation: 'spin 1s linear infinite' }} />
          <span style={{ color: 'var(--text-secondary)' }}>Loading user details...</span>
        </main>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="dash-layout">
        <main className="main-content" style={{ padding: '2rem' }}>
          <button className="btn btn-secondary" onClick={() => navigate('/dash')} style={{ marginBottom: '1.5rem' }}>
            <ArrowLeft size={16} />
            <span>Back to Users</span>
          </button>
          <div className="card" style={{ borderColor: 'rgba(239, 68, 68, 0.2)', backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}>
            {error || 'User not found.'}
          </div>
        </main>
      </div>
    );
  }

  const subscriptionUrl = api.getSubscriptionUrl(user.uuid);

  return (
    <div className="dash-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <Globe className="brand-icon" />
          <span>SubHub</span>
        </div>
        <nav>
          <ul className="nav-list">
            <li>
              <button
                className="nav-link active"
                onClick={() => navigate('/dash')}
                style={{ width: '100%', border: 'none', background: 'transparent', textAlign: 'left', cursor: 'pointer' }}
              >
                <ArrowLeft size={18} />
                <span>Back to Users</span>
              </button>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="top-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/dash')} style={{ padding: '0.5rem' }}>
              <ArrowLeft size={16} />
            </button>
            <h2 style={{ fontSize: '1.25rem' }}>Manage User: {user.name}</h2>
          </div>
          <div className="user-badge">
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success)' }}></span>
            <span>Admin ({username})</span>
          </div>
        </header>

        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
          
          {/* Top Panel: User info / Sub info */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
            
            {/* User Meta Card */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <UserCheck size={18} style={{ color: 'var(--primary)' }} />
                  <span>User Details</span>
                </h3>
                {!isEditingUser && (
                  <button className="btn btn-secondary btn-sm" onClick={() => setIsEditingUser(true)} style={{ padding: '0.35rem 0.5rem' }}>
                    <Edit2 size={12} />
                    <span>Edit</span>
                  </button>
                )}
              </div>

              {isEditingUser ? (
                <form onSubmit={handleUpdateUserDetails} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Name</label>
                    <input
                      type="text"
                      className="input"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Notes</label>
                    <input
                      type="text"
                      className="input"
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setIsEditingUser(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Save
                    </button>
                  </div>
                </form>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Name</span>
                    <span style={{ fontWeight: 600, fontSize: '1.05rem' }}>{user.name}</span>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Notes</span>
                    <span style={{ color: user.notes ? 'var(--text-primary)' : 'var(--text-muted)', fontSize: '0.9rem' }}>
                      {user.notes || 'No notes added'}
                    </span>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Date Created</span>
                    <span style={{ fontSize: '0.9rem' }}>
                      {new Date(user.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Subscription Link Card */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Globe size={18} style={{ color: 'var(--primary)' }} />
                <span>Subscription Link</span>
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.35rem' }}>Public URL</span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text"
                      className="input"
                      readOnly
                      value={subscriptionUrl}
                      style={{ fontSize: '0.8rem', fontFamily: 'monospace', flexGrow: 1, backgroundColor: 'rgba(8, 11, 17, 0.8)' }}
                    />
                    <button
                      className="btn btn-secondary"
                      onClick={() => copyToClipboard(subscriptionUrl, 'Subscription link')}
                      style={{ padding: '0.5rem' }}
                      title="Copy Link"
                    >
                      <Copy size={16} />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => copyToClipboard(user.uuid, 'User UUID')}
                    style={{ flexGrow: 1 }}
                  >
                    <Copy size={12} />
                    <span>Copy UUID</span>
                  </button>
                  <a
                    href={subscriptionUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary btn-sm"
                    style={{ flexGrow: 1, textDecoration: 'none' }}
                  >
                    <ExternalLink size={12} />
                    <span>Test Link</span>
                  </a>
                </div>
              </div>
            </div>

          </div>

          {/* Config Editor Area */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={20} style={{ color: 'var(--primary)' }} />
                <h3 style={{ fontSize: '1.2rem' }}>Configuration URIs</h3>
                <span className="badge badge-primary">{configs.length} Configs</span>
              </div>
              
              <button
                className="btn btn-primary"
                onClick={handleSaveConfigs}
                disabled={saving}
                style={{ width: '120px' }}
              >
                {saving ? (
                  <Loader2 size={16} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
                ) : (
                  <>
                    <Save size={16} />
                    <span>Save</span>
                  </>
                )}
              </button>
            </div>

            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Enter your configuration URIs (e.g. <code>vless://</code>, <code>vmess://</code>, <code>ss://</code>, <code>trojan://</code>) in the area below. Put <strong>one configuration per line</strong>. Empty lines will be filtered automatically.
            </div>

            <div style={{ position: 'relative' }}>
              <textarea
                className="textarea"
                value={rawConfigText}
                onChange={(e) => setRawConfigText(e.target.value)}
                placeholder="vless://my-vless-node-details...&#10;vmess://my-vmess-node-details...&#10;ss://my-shadowsocks-node-details..."
                style={{ minHeight: '320px', fontSize: '0.875rem', padding: '1rem', width: '100%' }}
                disabled={saving}
              />
            </div>
          </div>

        </div>
      </main>

      {/* Toast feedback */}
      {toastMessage && (
        <div className="toast">
          <Check size={16} />
          <span>{toastMessage}</span>
        </div>
      )}
      
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
