import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProfile } from '../api/client';
import useAuthStore from '../store/auth';
import XPBar from '../components/XPBar';
import Badge from '../components/Badge';
import Certificate from '../components/Certificate';
import styles from './Profile.module.css';

const ACHIEVEMENT_META = {
  first_win:        { label: 'Первая победа',           desc: 'Выиграй первую дуэль' },
  no_hint_streak_5: { label: '5 побед без подсказок',   desc: '5 побед подряд без подсказок' },
  speed_demon:      { label: 'Скоростной демон',        desc: 'Реши задачу за < 60 секунд' },
  comeback:         { label: 'Камбэк',                  desc: 'Победи после 3 поражений подряд' },
};

function getAchievementMeta(key) {
  if (ACHIEVEMENT_META[key]) return ACHIEVEMENT_META[key];
  if (key.startsWith('topic_master_')) {
    const topic = key.replace('topic_master_', '');
    return { label: `Мастер: ${topic}`, desc: `5 задач по теме "${topic}" решено верно` };
  }
  return { label: key, desc: '' };
}

const STATUS_CONFIG = {
  'Новичок': { color: '#64748b', next: 'Junior',  tip: 'Реши 10 задач и набери 300 XP' },
  'Junior':  { color: '#00ff88', next: 'Middle',  tip: 'Реши 25 задач и набери 1000 XP' },
  'Middle':  { color: '#0ea5e9', next: 'Senior',  tip: 'Реши 50 задач и набери 2500 XP' },
  'Senior':  { color: '#f59e0b', next: null,      tip: 'Максимальный уровень!' },
};

export default function Profile() {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .catch(() => setError('Не удалось загрузить профиль'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.loading}><div className={styles.spinner} /></div>;
  if (error) return <div className={styles.loading}><p>{error}</p></div>;

  const statusCfg = STATUS_CONFIG[profile.status] || STATUS_CONFIG['Новичок'];

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <button className={styles.back} onClick={() => navigate('/arena')}>← Арена</button>
        <button className={styles.leaderBtn} onClick={() => navigate('/leaderboard')}>🏆 Лидерборд</button>
        <button className={styles.logoutBtn} onClick={() => { logout(); navigate('/'); }}>Выйти</button>
      </div>

      <div className={styles.container}>

        {/* Hero */}
        <div className={styles.heroCard}>
          <div className={styles.heroBg} style={{ background: `radial-gradient(ellipse at top left, ${statusCfg.color}15, transparent 60%)` }} />
          <div className={styles.avatarWrap}>
            <div className={styles.avatar} style={{ borderColor: statusCfg.color, boxShadow: `0 0 20px ${statusCfg.color}40` }}>
              {profile.username[0].toUpperCase()}
            </div>
            {profile.streak >= 3 && (
              <div className={styles.streakBadge}>🔥{profile.streak}</div>
            )}
          </div>
          <div className={styles.heroInfo}>
            <h1 className={styles.username}>{profile.username}</h1>
            {profile.full_name && <p className={styles.fullName}>{profile.full_name}</p>}
            <div className={styles.statusRow}>
              <span className={styles.statusChip} style={{ color: statusCfg.color, borderColor: statusCfg.color + '50', background: statusCfg.color + '12' }}>
                {profile.status}
              </span>
              {statusCfg.next && <span className={styles.statusTip}>{statusCfg.tip}</span>}
            </div>
          </div>
        </div>

        {/* XP Bar */}
        <XPBar xp={profile.xp} status={profile.status} />

        {/* Stats */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard} style={{ borderColor: '#00ff8840' }}>
            <div className={styles.statIcon}>⚡</div>
            <div className={styles.statNum} style={{ color: '#00ff88' }}>{profile.xp.toLocaleString()}</div>
            <div className={styles.statLabel}>XP</div>
          </div>
          <div className={styles.statCard} style={{ borderColor: '#0ea5e940' }}>
            <div className={styles.statIcon}>✅</div>
            <div className={styles.statNum} style={{ color: '#0ea5e9' }}>{profile.solvedCount}</div>
            <div className={styles.statLabel}>Решено задач</div>
          </div>
          <div className={styles.statCard} style={{ borderColor: profile.streak >= 7 ? '#f59e0b40' : '#1e2d40' }}>
            <div className={styles.statIcon}>{profile.streak >= 7 ? '🔥' : '📅'}</div>
            <div className={styles.statNum} style={{ color: profile.streak >= 7 ? '#f59e0b' : 'var(--text)' }}>
              {profile.streak}
            </div>
            <div className={styles.statLabel}>
              Стрик {profile.streak >= 7 ? '(+10% XP!)' : profile.streak > 0 ? 'дней' : 'дней'}
            </div>
          </div>
          <div className={styles.statCard} style={{ borderColor: '#a78bfa40' }}>
            <div className={styles.statIcon}>🏅</div>
            <div className={styles.statNum} style={{ color: '#a78bfa' }}>{profile.achievements.length}</div>
            <div className={styles.statLabel}>Достижений</div>
          </div>
        </div>

        {/* Achievements */}
        {profile.achievements.length > 0 ? (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>🎖 Достижения</h2>
            <div className={styles.badges}>
              {profile.achievements.map((a) => {
                const meta = getAchievementMeta(a.key);
                return <Badge key={a.key} badgeKey={a.key} label={meta.label} desc={meta.desc} />;
              })}
            </div>
          </section>
        ) : (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>🎖 Достижения</h2>
            <div className={styles.emptyBlock}>
              <p>Выиграй первую дуэль, чтобы получить достижение ⚡</p>
              <button className={styles.arenaBtn} onClick={() => navigate('/arena')}>Начать дуэль</button>
            </div>
          </section>
        )}

        {/* Certificates */}
        {profile.certificates.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>📜 Сертификаты</h2>
            <div className={styles.certs}>
              {profile.certificates.map((c) => (
                <Certificate key={c.level} username={profile.full_name || profile.username} level={c.level} issuedAt={c.issued_at} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
