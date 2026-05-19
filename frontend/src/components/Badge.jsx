import styles from './Badge.module.css';

const BADGE_CONFIG = {
  first_win:        { icon: '⚡', label: 'Первая победа',         color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  no_hint_streak_5: { icon: '🎯', label: '5 побед без подсказок', color: '#00ff88', bg: 'rgba(0,255,136,0.12)'  },
  speed_demon:      { icon: '💨', label: 'Скоростной демон',      color: '#0ea5e9', bg: 'rgba(14,165,233,0.12)' },
  comeback:         { icon: '🔥', label: 'Камбэк',                color: '#ef4444', bg: 'rgba(239,68,68,0.12)'  },
};

function getConfig(key) {
  if (BADGE_CONFIG[key]) return BADGE_CONFIG[key];
  if (key.startsWith('topic_master_')) {
    const topic = key.replace('topic_master_', '');
    return { icon: '🏅', label: `Мастер: ${topic}`, color: '#a78bfa', bg: 'rgba(167,139,250,0.12)' };
  }
  return { icon: '✦', label: key, color: '#64748b', bg: 'rgba(100,116,139,0.12)' };
}

export default function Badge({ badgeKey, label, desc }) {
  const cfg = getConfig(badgeKey || '');

  return (
    <div className={styles.badge} style={{ borderColor: cfg.color + '40', background: cfg.bg }} title={desc}>
      <div className={styles.iconWrap} style={{ color: cfg.color }}>
        <span className={styles.icon}>{cfg.icon}</span>
      </div>
      <div className={styles.info}>
        <span className={styles.label} style={{ color: cfg.color }}>{cfg.label || label}</span>
        {desc && <span className={styles.desc}>{desc}</span>}
      </div>
    </div>
  );
}
