import { useEffect, useMemo, useState } from 'react';
import editIcon from '../../assets/edit.png';

function formatDate(value) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function StatusBanner({ status }) {
  if (!status.message) {
    return null;
  }

  return <p className={`status-message status-message--${status.type}`}>{status.message}</p>;
}

function RoomCard({ room, compact = false, onSave, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [roomName, setRoomName] = useState(room.room_name);

  useEffect(() => {
    setRoomName(room.room_name);
  }, [room.room_name]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!roomName.trim()) {
      return;
    }

    await onSave(room.id, roomName.trim());
    setIsEditing(false);
  };

  return (
    <article className={`room-card ${compact ? 'room-card--compact' : ''}`}>
      <div className="room-card__top">
        <div>
          <span className="room-card__label">{room.role}</span>
          <h3>{room.room_name}</h3>
        </div>

        <button className="icon-button" type="button" onClick={() => setIsEditing((value) => !value)}>
          <img src={editIcon} alt="Editar sala" />
        </button>
      </div>

      <p className="room-card__code">Code {room.code}</p>
      <p className="room-card__meta">Atualizado em {formatDate(room.updated_at)}</p>

      {isEditing ? (
        <form className="inline-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={roomName}
            onChange={(event) => setRoomName(event.target.value)}
            placeholder="Novo nome da room"
          />
          <div className="inline-form__actions">
            <button className="small-button" type="submit">
              Save
            </button>
            <button className="small-button small-button--danger" type="button" onClick={() => onDelete(room.id)}>
              Delete
            </button>
          </div>
        </form>
      ) : null}
    </article>
  );
}

function Sidebar({ currentUser, onUpdateUser, onDeleteUser, onLogout }) {
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [form, setForm] = useState({
    email: currentUser.email,
    username: currentUser.username,
    password: '',
  });

  const initials = useMemo(() => currentUser.username.slice(0, 2).toUpperCase(), [currentUser.username]);

  useEffect(() => {
    setForm({
      email: currentUser.email,
      username: currentUser.username,
      password: '',
    });
  }, [currentUser.email, currentUser.username]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {};

    if (form.email.trim() && form.email.trim() !== currentUser.email) {
      payload.email = form.email.trim();
    }

    if (form.username.trim() && form.username.trim() !== currentUser.username) {
      payload.username = form.username.trim();
    }

    if (form.password.trim()) {
      payload.password = form.password.trim();
    }

    if (!Object.keys(payload).length) {
      setIsEditingUser(false);
      return;
    }

    await onUpdateUser(payload);
    setForm((current) => ({
      ...current,
      password: '',
    }));
    setIsEditingUser(false);
  };

  return (
    <aside className="home-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand__mark">R</div>
        <div>
          <strong>Rogues</strong>
          <p>Command center</p>
        </div>
      </div>

      <section className="sidebar-panel sidebar-panel--profile">
        <div className="profile-header">
          <div className="profile-avatar">{initials}</div>
          <button className="icon-button" type="button" onClick={() => setIsEditingUser((value) => !value)}>
            <img src={editIcon} alt="Editar usuario" />
          </button>
        </div>

        <h2>{currentUser.username}</h2>
        <p>{currentUser.email}</p>

        <dl className="profile-meta">
          <div>
            <dt>User ID</dt>
            <dd>{currentUser.id}</dd>
          </div>
          <div>
            <dt>Created</dt>
            <dd>{formatDate(currentUser.created_at)}</dd>
          </div>
        </dl>

        {isEditingUser ? (
          <form className="inline-form inline-form--stacked" onSubmit={handleSubmit}>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" />
            <input
              name="username"
              type="text"
              value={form.username}
              onChange={handleChange}
              placeholder="Username"
            />
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Nova senha"
            />
            <div className="inline-form__actions">
              <button className="small-button" type="submit">
                Save profile
              </button>
            </div>
          </form>
        ) : null}
      </section>

      <section className="sidebar-panel">
        <div className="storage-row">
          <span>Images</span>
          <strong>10%</strong>
        </div>
        <div className="storage-bar">
          <div className="storage-bar__fill" />
        </div>
      </section>

      <section className="sidebar-panel sidebar-panel--actions">
        <button className="sidebar-action" type="button" onClick={onLogout}>
          Logout
        </button>
        <button className="sidebar-action sidebar-action--danger" type="button" onClick={onDeleteUser}>
          Delete account
        </button>
      </section>
    </aside>
  );
}

export function HomePage(props) {
  const {
    currentUser,
    recentRooms,
    allRooms,
    status,
    isLoading,
    onRefresh,
    onLogout,
    onCreateRoom,
    onUpdateRoom,
    onDeleteRoom,
    onUpdateUser,
    onDeleteUser,
  } = props;

  const safeRecentRooms = Array.isArray(recentRooms) ? recentRooms : [];
  const safeAllRooms = Array.isArray(allRooms) ? allRooms : [];
  const [newRoomName, setNewRoomName] = useState('');

  const handleCreateRoom = async (event) => {
    event.preventDefault();

    if (!newRoomName.trim()) {
      return;
    }

    await onCreateRoom(newRoomName.trim());
    setNewRoomName('');
  };

  return (
    <main className="home-shell">
      <Sidebar
        currentUser={currentUser}
        onUpdateUser={onUpdateUser}
        onDeleteUser={onDeleteUser}
        onLogout={onLogout}
      />

      <section className="home-main">
        <header className="home-header">
          <div>
            <span className="home-header__eyebrow">Welcome back</span>
            <h1>Your table is ready</h1>
            <p>Veja seus jogos recentes, atualize rooms e gerencie sua conta sem sair da home.</p>
          </div>

          <div className="home-header__actions">
            <button className="primary-button home-button" type="button" onClick={onRefresh}>
              Refresh
            </button>
          </div>
        </header>

        <StatusBanner status={status} />

        <section className="games-panel">
          <div className="games-panel__top">
            <div>
              <span className="section-kicker">Quick actions</span>
              <h2>Room controls</h2>
            </div>

            <div className="games-panel__buttons">
              <button className="primary-button home-button" type="submit" form="create-room-form">
                New
              </button>
              <button className="secondary-button home-button" type="button" disabled>
                Join
              </button>
            </div>
          </div>

          <form className="create-room-form" id="create-room-form" onSubmit={handleCreateRoom}>
            <input
              type="text"
              value={newRoomName}
              onChange={(event) => setNewRoomName(event.target.value)}
              placeholder="Name your next campaign"
            />
          </form>

          <div className="room-grid room-grid--compact">
            {safeRecentRooms.length ? (
              safeRecentRooms.map((room) => (
                <RoomCard
                  key={`recent-${room.id}`}
                  room={room}
                  compact
                  onSave={onUpdateRoom}
                  onDelete={onDeleteRoom}
                />
              ))
            ) : (
              <div className="empty-state">Nenhum jogo recente encontrado para este usuario.</div>
            )}
          </div>
        </section>

        <section className="games-panel games-panel--dark">
          <div className="games-panel__top">
            <div>
              <span className="section-kicker">Collection</span>
              <h2>All games</h2>
            </div>
            <span className="games-count">{isLoading ? 'Loading...' : `${safeAllRooms.length} rooms`}</span>
          </div>

          <div className="room-grid">
            {safeAllRooms.length ? (
              safeAllRooms.map((room) => (
                <RoomCard key={room.id} room={room} onSave={onUpdateRoom} onDelete={onDeleteRoom} />
              ))
            ) : (
              <div className="empty-state">Ainda nao ha rooms cadastradas para aparecer aqui.</div>
            )}
          </div>
        </section>

        <footer className="home-footer">Rogues demo front for faculdade delivery.</footer>
      </section>
    </main>
  );
}
