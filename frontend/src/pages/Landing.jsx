import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/auth';
import styles from './Landing.module.css';

export default function Landing() {
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);

  return (
    <div className={styles.page}>
      <nav className={styles.nav}>
        <span className={styles.logo}>Algo<span>Rank</span></span>
        <div className={styles.navLinks}>
          <button onClick={() => navigate('/leaderboard')} className={styles.navBtn}>Лидерборд</button>
          {token
            ? <button onClick={() => navigate('/arena')} className={styles.navBtnAccent}>Играть</button>
            : <button onClick={() => navigate('/auth')} className={styles.navBtnAccent}>Войти</button>
          }
        </div>
      </nav>

      <section className={styles.hero}>
        <div className={styles.heroLabel}>Алгоритмические интервью</div>
        <h1 className={styles.heroTitle}>
          Дуэли с <span className={styles.accent}>ИИ</span>.<br />
          Рост без потолка.
        </h1>
        <p className={styles.heroSub}>
          Решай задачи, побеждай ИИ, получай сертификаты.<br />
          Реальная подготовка к техническим интервью.
        </p>
        <div className={styles.heroBtns}>
          <button className={styles.btnPrimary} onClick={() => navigate(token ? '/arena' : '/auth')}>
            Начать дуэль
          </button>
          <button className={styles.btnSecondary} onClick={() => navigate('/leaderboard')}>
            Смотреть топ
          </button>
        </div>
      </section>

      <section className={styles.features}>
        <div className={styles.feature}>
          <div className={styles.featureIcon}>⚔</div>
          <h3>Дуэли с ИИ</h3>
          <p>Gemini генерирует уникальные задачи под твой уровень и оценивает решение в реальном времени</p>
        </div>
        <div className={styles.feature}>
          <div className={styles.featureIcon}>🏆</div>
          <h3>Геймификация</h3>
          <p>XP, стрики, достижения и статусы от Новичка до Senior. Соревнуйся в глобальном лидерборде</p>
        </div>
        <div className={styles.feature}>
          <div className={styles.featureIcon}>📜</div>
          <h3>Сертификаты</h3>
          <p>Получи PDF-сертификат Junior, Middle или Senior и покажи рекрутеру реальный прогресс</p>
        </div>
      </section>

      <section className={styles.levels}>
        <h2 className={styles.sectionTitle}>Путь к <span className={styles.accent}>Senior</span></h2>
        <div className={styles.levelCards}>
          {[
            { name: 'Новичок', xp: '0–299 XP', tasks: '< 10 задач', color: '#64748b' },
            { name: 'Junior', xp: '300+ XP', tasks: '10+ задач', color: '#00ff88' },
            { name: 'Middle', xp: '1000+ XP', tasks: '25+ задач', color: '#0ea5e9' },
            { name: 'Senior', xp: '2500+ XP', tasks: '50+ задач', color: '#f59e0b' },
          ].map((l) => (
            <div key={l.name} className={styles.levelCard} style={{ borderColor: l.color }}>
              <div className={styles.levelName} style={{ color: l.color }}>{l.name}</div>
              <div className={styles.levelXp}>{l.xp}</div>
              <div className={styles.levelTasks}>{l.tasks}</div>
            </div>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>
        <span className={styles.logo}>Algo<span>Rank</span></span>
        <span className={styles.footerSub}>Готовься. Побеждай. Расти.</span>
      </footer>
    </div>
  );
}
