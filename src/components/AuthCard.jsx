function StatusMessage({ status }) {
  if (!status.message) {
    return null;
  }

  return <p className={`status-message status-message--${status.type}`}>{status.message}</p>;
}

function LoginView({
  form,
  status,
  isSubmitting,
  onChange,
  onSubmit,
  onSwitchMode,
}) {
  return (
    <>
      <header className="login-card__header">
        <h2>SIGN IN</h2>
      </header>

      <form className="login-form" onSubmit={onSubmit}>
        <label className="input-group" htmlFor="email">
          <span>Email</span>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="Who are you?"
            value={form.email}
            onChange={onChange}
          />
        </label>

        <label className="input-group" htmlFor="password">
          <span>Password</span>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Is it really you?"
            value={form.password}
            onChange={onChange}
          />
        </label>

        <button className="ghost-link" type="button">
          Forgot Password?
        </button>

        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Loading...' : 'Login'}
        </button>

        <div className="divider">OR</div>

        <button className="create-account" type="button" onClick={onSwitchMode}>
          Create a <strong>new account!</strong>
        </button>

        <StatusMessage status={status} />
      </form>
    </>
  );
}

function RegisterView({
  form,
  status,
  isSubmitting,
  onChange,
  onSubmit,
  onSwitchMode,
}) {
  return (
    <>
      <header className="login-card__header">
        <h2>SIGN UP</h2>
      </header>

      <form className="login-form" onSubmit={onSubmit}>
        <div className="form-grid">
          <label className="input-group" htmlFor="register-email">
            <span>Email</span>
            <input
              id="register-email"
              name="email"
              type="email"
              placeholder="Who are you?"
              value={form.email}
              onChange={onChange}
            />
          </label>

          <label className="input-group" htmlFor="register-username">
            <span>Username</span>
            <input
              id="register-username"
              name="username"
              type="text"
              placeholder="What's your name?"
              value={form.username}
              onChange={onChange}
            />
          </label>

          <label className="input-group" htmlFor="register-password">
            <span>Password</span>
            <input
              id="register-password"
              name="password"
              type="password"
              placeholder="Is it really you?"
              value={form.password}
              onChange={onChange}
            />
          </label>

          <label className="input-group" htmlFor="register-confirm-password">
            <span>Confirm password</span>
            <input
              id="register-confirm-password"
              name="confirmPassword"
              type="password"
              placeholder="Did you type it correctly?"
              value={form.confirmPassword}
              onChange={onChange}
            />
          </label>
        </div>

        <button className="primary-button primary-button--compact" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Create Account'}
        </button>

        <div className="divider">OR</div>

        <button className="create-account" type="button" onClick={onSwitchMode}>
          <strong>Login</strong>
        </button>

        <StatusMessage status={status} />
      </form>
    </>
  );
}

export function AuthCard(props) {
  const {
    mode,
    loginForm,
    registerForm,
    status,
    isSubmitting,
    onModeChange,
    onLoginChange,
    onRegisterChange,
    onLoginSubmit,
    onRegisterSubmit,
  } = props;

  return (
    <div className={`login-card ${mode === 'register' ? 'login-card--wide' : ''}`}>
      <div className="login-card__shadow" />

      <div className="login-card__content">
        {mode === 'login' ? (
          <LoginView
            form={loginForm}
            status={status}
            isSubmitting={isSubmitting}
            onChange={onLoginChange}
            onSubmit={onLoginSubmit}
            onSwitchMode={() => onModeChange('register')}
          />
        ) : (
          <RegisterView
            form={registerForm}
            status={status}
            isSubmitting={isSubmitting}
            onChange={onRegisterChange}
            onSubmit={onRegisterSubmit}
            onSwitchMode={() => onModeChange('login')}
          />
        )}
      </div>
    </div>
  );
}
