import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { User } from '../api';
import {
  Users,
  Layers,
  Search,
  Plus,
  Copy,
  Trash2,
  Settings,
  LogOut,
  FolderOpen,
  Check,
  Globe,
  Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Dashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserNotes, setNewUserNotes] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Feedback states
  const [copiedId, setCopiedId] = useState<number | null>(null);
  
  const { logout, username } = useAuth();
  const navigate = useNavigate();

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await api.getUsers();
      setUsers(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim()) {
      setModalError('User Name is required.');
      return;
    }

    setSubmitting(true);
    setModalError(null);
    try {
      const newUser = await api.createUser(newUserName, newUserNotes);
      setUsers((prev) => [newUser, ...prev]);
      setNewUserName('');
      setNewUserNotes('');
      setIsModalOpen(false);
    } catch (err: any) {
      setModalError(err.message || 'Failed to create user.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUser = async (id: number, name: string) => {
    if (!window.confirm(`Are you sure you want to delete user "${name}"? All configuration data will be deleted.`)) {
      return;
    }
    try {
      await api.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete user.');
    }
  };

  const copyToClipboard = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filtered list
  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.uuid.toLowerCase().includes(q);
  });

  // Calculate statistics
  const totalUsers = users.length;
  const totalConfigs = users.reduce((sum, u) => sum + (u.config_count || 0), 0);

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
              <a href="#" className="nav-link active">
                <Users size={18} />
                <span>Users</span>
              </a>
            </li>
          </ul>
        </nav>
        
        <div className="nav-spacer" />
        
        <button className="nav-link btn-secondary" style={{ width: '100%', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'flex-start', background: 'transparent' }} onClick={logout}>
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* Main View */}
      <main className="main-content">
        <header className="top-bar">
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>User Directory</h2>
          </div>
          <div className="user-badge">
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success)' }}></span>
            <span>Admin ({username})</span>
          </div>
        </header>

        <div className="container">
          {/* Stats Cards */}
          <section className="stats-grid">
            <div className="card stat-card">
              <div className="stat-info">
                <h3>Total Users</h3>
                <div className="stat-value">{totalUsers}</div>
              </div>
              <div className="stat-icon">
                <Users size={24} />
              </div>
            </div>
            <div className="card stat-card">
              <div className="stat-info">
                <h3>Active Configurations</h3>
                <div className="stat-value">{totalConfigs}</div>
              </div>
              <div className="stat-icon">
                <Layers size={24} />
              </div>
            </div>
            <div className="card stat-card">
              <div className="stat-info">
                <h3>System Status</h3>
                <div className="stat-value" style={{ fontSize: '1.25rem', color: 'var(--success)', marginTop: '0.5rem', fontWeight: 600 }}>ONLINE</div>
              </div>
              <div className="stat-icon" style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}>
                <Globe size={24} />
              </div>
            </div>
          </section>

          {/* Directory Control Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
            <div className="search-bar">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                className="input search-input"
                placeholder="Search by name or UUID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
              <Plus size={18} />
              <span>Add User</span>
            </button>
          </div>

          {/* Users Table */}
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '200px', gap: '1rem' }}>
              <Loader2 size={36} className="spin" style={{ color: 'var(--primary)', animation: 'spin 1s linear infinite' }} />
              <span style={{ color: 'var(--text-secondary)' }}>Loading directory...</span>
            </div>
          ) : error ? (
            <div className="card" style={{ borderColor: 'rgba(239, 68, 68, 0.2)', backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}>
              {error}
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
              <FolderOpen size={48} style={{ color: 'var(--text-muted)' }} />
              <div>
                <h4 style={{ marginBottom: '0.25rem' }}>No users found</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  {searchQuery ? 'Try modifying your search criteria.' : 'Get started by creating your first subscription user.'}
                </p>
              </div>
              {!searchQuery && (
                <button className="btn btn-primary btn-sm" onClick={() => setIsModalOpen(true)}>
                  Create User
                </button>
              )}
            </div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>User Name</th>
                    <th>UUID</th>
                    <th>Configurations</th>
                    <th>Date Added</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td style={{ fontWeight: 600 }}>{user.name}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <code style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                            {user.uuid}
                          </code>
                          <button
                            title="Copy UUID"
                            onClick={() => copyToClipboard(user.uuid, user.id)}
                            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                          >
                            {copiedId === user.id ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
                          </button>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-primary">
                          {user.config_count || 0} configs
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>
                        {new Date(user.created_at).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => navigate(`/dash/users/${user.id}`)}
                          >
                            <Settings size={14} />
                            <span>Manage</span>
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteUser(user.id, user.name)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Creation Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Create User</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.25rem' }}
              >
                &times;
              </button>
            </div>
            {modalError && (
              <div style={{ backgroundColor: 'var(--danger-soft)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.875rem' }}>
                {modalError}
              </div>
            )}
            <form onSubmit={handleCreateUser}>
              <div className="form-group">
                <label className="form-label">User Name</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. John Doe"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  required
                  disabled={submitting}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Notes (Optional)</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Device type, region limit..."
                  value={newUserNotes}
                  onChange={(e) => setNewUserNotes(e.target.value)}
                  disabled={submitting}
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)} disabled={submitting}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Alert */}
      {copiedId && (
        <div className="toast">
          <Check size={16} />
          <span>UUID Copied!</span>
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
