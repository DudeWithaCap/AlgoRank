import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/auth';
import { login, register } from '../api/client';
import styles from './Auth.module.css';

export default function Auth() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [tab, setTab] = useState('login');
  const [form, setForm] = useState({ full_name: '', username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      let data;
      if (tab === 'login') {
        data = await login(form.email, form.password);
      } else {
        data = await register(form.full_name, form.username, form.email, form.password);
      }
      setAuth(data.token, data.user);
      navigate('/arena');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logoRow}>
          <span className={styles.logo}>Algo<span>Rank</span></span>
          <p className={styles.logoSub}>Алгоритмические дуэли с ИИ</p>
        </div>

        <div className={styles.tabs}>
          <button className={tab === 'login' ? styles.tabActive : styles.tab} onClick={() => { setTab('login'); setError(''); }}>Войти</button>
          <button className={tab === 'register' ? styles.tabActive : styles.tab} onClick={() => { setTab('register'); setError(''); }}>Регистрация</button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          {tab === 'register' && (
            <>
              <div className={styles.field}>
                <label>Полное имя <span className={styles.private}>приватно · для сертификата</span></label>
                <input name="full_name" value={form.full_name} onChange={handleChange}
                  placeholder="Иван Иванов" required autoComplete="name" />
              </div>
              <div className={styles.field}>
                <label>Никнейм <span className={styles.public}>публичный</span></label>
                <input name="username" value={form.username} onChange={handleChange}
                  placeholder="algoracer" required autoComplete="username" />
              </div>
            </>
          )}
          <div className={styles.field}>
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange}
              placeholder="you@example.com" required autoComplete="email" />
          </div>
          <div className={styles.field}>
            <label>Пароль</label>
            <input name="password" type="password" value={form.password} onChange={handleChange}
              placeholder="••••••••" required autoComplete={tab === 'login' ? 'current-password' : 'new-password'} />
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <button type="submit" className={styles.submit} disabled={loading}>
            {loading ? 'Загрузка...' : tab === 'login' ? 'Войти' : 'Создать аккаунт'}
          </button>
        </form>
      </div>
    </div>
  );
}
