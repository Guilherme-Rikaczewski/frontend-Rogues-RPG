import { useEffect, useState } from 'react';
import { AuthCard } from './components/AuthCard';
import { HomePage } from './components/HomePage';
import {
  createRoom,
  createUser,
  deleteRoom,
  deleteUser,
  getAllRooms,
  getRecentRooms,
  readUser,
  updateRoom,
  updateUser,
} from './lib/api';
import { getApiBaseUrl } from './lib/config';

const STORAGE_KEY = 'rogues-demo-user';
const SESSION_KEY = 'rogues-active-session';

const loginInitialForm = {
  email: '',
  password: '',
};

const registerInitialForm = {
  email: '',
  username: '',
  password: '',
  confirmPassword: '',
};

export default function App() {
  const [screen, setScreen] = useState('auth');
  const [mode, setMode] = useState('login');
  const [loginForm, setLoginForm] = useState(loginInitialForm);
  const [registerForm, setRegisterForm] = useState(registerInitialForm);
  const [status, setStatus] = useState({
    type: 'idle',
    message: '',
  });
  const [homeStatus, setHomeStatus] = useState({
    type: 'idle',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isHomeLoading, setIsHomeLoading] = useState(false);
  const [demoUser, setDemoUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [recentRooms, setRecentRooms] = useState([]);
  const [allRooms, setAllRooms] = useState([]);

  useEffect(() => {
    const storedUser = window.localStorage.getItem(STORAGE_KEY);
    const activeSession = window.localStorage.getItem(SESSION_KEY);

    if (!storedUser) {
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      setDemoUser(parsedUser);
      setLoginForm({
        email: parsedUser.email,
        password: parsedUser.password,
      });

      if (activeSession) {
        loadHomeData(parsedUser.id);
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(SESSION_KEY);
    }
  }, []);

  const persistDemoUser = (user) => {
    setDemoUser(user);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  };

  const clearSession = () => {
    setCurrentUser(null);
    setRecentRooms([]);
    setAllRooms([]);
    setHomeStatus({
      type: 'idle',
      message: '',
    });
    window.localStorage.removeItem(SESSION_KEY);
  };

  const loadHomeData = async (userId) => {
    setIsHomeLoading(true);

    try {
      const [user, recent, all] = await Promise.all([
        readUser(userId),
        getRecentRooms(userId),
        getAllRooms(userId),
      ]);

      if (!user || typeof user !== 'object') {
        throw new Error('O backend nao retornou um usuario valido para montar a home.');
      }

      setCurrentUser(user);
      setRecentRooms(Array.isArray(recent) ? recent : []);
      setAllRooms(Array.isArray(all) ? all : []);
      setScreen('home');
      setHomeStatus({
        type: 'success',
        message: 'Home carregada com dados reais do backend.',
      });
    } catch (error) {
      setHomeStatus({
        type: 'error',
        message: error.message,
      });
      setScreen('auth');
      window.localStorage.removeItem(SESSION_KEY);
    } finally {
      setIsHomeLoading(false);
    }
  };

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setStatus({
      type: 'idle',
      message: '',
    });
  };

  const handleLoginChange = (event) => {
    const { name, value } = event.target;
    setLoginForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleRegisterChange = (event) => {
    const { name, value } = event.target;
    setRegisterForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();

    if (
      !registerForm.email.trim() ||
      !registerForm.username.trim() ||
      !registerForm.password.trim() ||
      !registerForm.confirmPassword.trim()
    ) {
      setStatus({
        type: 'error',
        message: 'Preencha todos os campos para criar a conta.',
      });
      return;
    }

    if (registerForm.password !== registerForm.confirmPassword) {
      setStatus({
        type: 'error',
        message: 'A confirmacao de senha precisa ser igual a senha.',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const createdUser = await createUser({
        email: registerForm.email.trim(),
        username: registerForm.username.trim(),
        password: registerForm.password,
      });

      const localDemoUser = {
        id: createdUser.id,
        email: createdUser.email,
        username: createdUser.username,
        password: registerForm.password,
      };

      persistDemoUser(localDemoUser);
      setLoginForm({
        email: createdUser.email,
        password: registerForm.password,
      });
      setRegisterForm(registerInitialForm);
      setMode('login');
      setStatus({
        type: 'success',
        message: `Conta criada com sucesso para ${createdUser.username}. Agora voce pode testar o login.`,
      });
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();

    if (!loginForm.email.trim() || !loginForm.password.trim()) {
      setStatus({
        type: 'error',
        message: 'Preencha email e senha para continuar.',
      });
      return;
    }

    if (!demoUser) {
      setStatus({
        type: 'error',
        message:
          'Crie uma conta primeiro. Como ainda nao existe rota de autenticacao, o login provisoriamente usa o usuario criado nesta interface.',
      });
      return;
    }

    if (
      loginForm.email.trim().toLowerCase() !== demoUser.email.toLowerCase() ||
      loginForm.password !== demoUser.password
    ) {
      setStatus({
        type: 'error',
        message:
          'Email ou senha diferentes do usuario salvo localmente para demonstracao.',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await readUser(demoUser.id);
      window.localStorage.setItem(SESSION_KEY, String(demoUser.id));
      await loadHomeData(demoUser.id);
      setStatus({
        type: 'success',
        message: 'Login confirmado.',
      });
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    setScreen('auth');
    setStatus({
      type: 'success',
      message: 'Sessao encerrada.',
    });
  };

  const handleRefreshHome = async () => {
    if (!currentUser) {
      return;
    }

    await loadHomeData(currentUser.id);
  };

  const handleCreateRoom = async (roomName) => {
    if (!currentUser) {
      return;
    }

    setHomeStatus({
      type: 'info',
      message: 'Criando nova room...',
    });

    try {
      await createRoom(currentUser.id, {
        room_name: roomName,
      });
      await loadHomeData(currentUser.id);
      setHomeStatus({
        type: 'success',
        message: `Room "${roomName}" criada com sucesso.`,
      });
    } catch (error) {
      setHomeStatus({
        type: 'error',
        message: error.message,
      });
    }
  };

  const handleUpdateRoom = async (roomId, roomName) => {
    if (!currentUser) {
      return;
    }

    try {
      await updateRoom(roomId, {
        room_name: roomName,
      });
      await loadHomeData(currentUser.id);
      setHomeStatus({
        type: 'success',
        message: 'Nome da room atualizado.',
      });
    } catch (error) {
      setHomeStatus({
        type: 'error',
        message: error.message,
      });
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (!currentUser) {
      return;
    }

    try {
      await deleteRoom(roomId);
      await loadHomeData(currentUser.id);
      setHomeStatus({
        type: 'success',
        message: 'Room removida com sucesso.',
      });
    } catch (error) {
      setHomeStatus({
        type: 'error',
        message: error.message,
      });
    }
  };

  const handleUpdateUser = async (payload) => {
    if (!currentUser) {
      return;
    }

    try {
      const updatedUser = await updateUser(currentUser.id, payload);
      const nextDemoUser = {
        ...demoUser,
        id: updatedUser.id,
        email: updatedUser.email,
        username: updatedUser.username,
        password: payload.password ? payload.password.trim() : demoUser.password,
      };

      persistDemoUser(nextDemoUser);
      setLoginForm({
        email: nextDemoUser.email,
        password: nextDemoUser.password,
      });
      setCurrentUser(updatedUser);
      setHomeStatus({
        type: 'success',
        message: 'Dados do usuario atualizados.',
      });
    } catch (error) {
      setHomeStatus({
        type: 'error',
        message: error.message,
      });
    }
  };

  const handleDeleteUser = async () => {
    if (!currentUser) {
      return;
    }

    try {
      await deleteUser(currentUser.id);
      window.localStorage.removeItem(STORAGE_KEY);
      clearSession();
      setDemoUser(null);
      setLoginForm(loginInitialForm);
      setScreen('auth');
      setStatus({
        type: 'success',
        message: 'Conta removida com sucesso.',
      });
    } catch (error) {
      setHomeStatus({
        type: 'error',
        message: error.message,
      });
    }
  };

  if (screen === 'home' && currentUser) {
    return (
      <HomePage
        currentUser={currentUser}
        recentRooms={recentRooms}
        allRooms={allRooms}
        status={homeStatus}
        isLoading={isHomeLoading}
        onRefresh={handleRefreshHome}
        onLogout={handleLogout}
        onCreateRoom={handleCreateRoom}
        onUpdateRoom={handleUpdateRoom}
        onDeleteRoom={handleDeleteRoom}
        onUpdateUser={handleUpdateUser}
        onDeleteUser={handleDeleteUser}
      />
    );
  }

  return (
    <main className="app-shell">
      <div className="ambient-glow ambient-glow-left" />
      <div className="ambient-glow ambient-glow-right" />

      <section className="login-layout login-layout--single">
        <div className="brand-panel brand-panel--centered">
          <span className="brand-tag">RPG tabletop platform</span>
          <h1>Rogues</h1>
          <p>
            Front de entrega para testar a criacao de conta agora e validar o
            fluxo de login provisoriamente ate a autenticacao existir.
          </p>

          <dl className="brand-meta">
            <div>
              <dt>API base</dt>
              <dd>{getApiBaseUrl()}</dd>
            </div>
            <div>
              <dt>Home atual</dt>
              <dd>Rooms reais, perfil editavel e criacao de salas</dd>
            </div>
          </dl>
        </div>

        <AuthCard
          mode={mode}
          loginForm={loginForm}
          registerForm={registerForm}
          status={status}
          isSubmitting={isSubmitting}
          onModeChange={handleModeChange}
          onLoginChange={handleLoginChange}
          onRegisterChange={handleRegisterChange}
          onLoginSubmit={handleLoginSubmit}
          onRegisterSubmit={handleRegisterSubmit}
        />
      </section>
    </main>
  );
}
