import styles from './XPBar.module.css';

const LEVELS = [
  { name: 'Новичок', min: 0,    max: 300,  color: '#64748b' },
  { name: 'Junior',  min: 300,  max: 1000, color: '#00ff88' },
  { name: 'Middle',  min: 1000, max: 2500, color: '#0ea5e9' },
  { name: 'Senior',  min: 2500, max: null, color: '#f59e0b' },
];

export default function XPBar({ xp, status }) {
  const idx = LEVELS.findIndex(l => l.name === status);
  const current = LEVELS[idx] || LEVELS[0];
  const next = LEVELS[idx + 1];
  const isSenior = !next;

  const pct = isSenior ? 100
    : Math.min(100, Math.round(((xp - current.min) / (current.max - current.min)) * 100));

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div className={styles.levelInfo}>
          <span className={styles.currentLevel} style={{ color: current.color }}>{current.name}</span>
          {next && <span className={styles.arrow}>→</span>}
          {next && <span className={styles.nextLevel} style={{ color: next.color }}>{next.name}</span>}
        </div>
        <div className={styles.xpInfo}>
          {isSenior
            ? <span className={styles.maxed}>Максимальный уровень 🏆</span>
            : <><span className={styles.xpCurrent}>{xp.toLocaleString()} XP</span><span className={styles.xpSep}>/</span><span className={styles.xpNext}>{current.max.toLocaleString()}</span></>
          }
        </div>
      </div>

      <div className={styles.trackWrap}>
        <div className={styles.track}>
          <div
            className={styles.fill}
            style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${current.color}, ${next?.color || current.color})` }}
          >
            <div className={styles.shine} />
          </div>
        </div>
        <span className={styles.pct}>{pct}%</span>
      </div>

      <div className={styles.milestones}>
        {LEVELS.map((l, i) => {
          const reached = xp >= l.min;
          return (
            <div key={l.name} className={`${styles.milestone} ${reached ? styles.reached : ''}`}>
              <div className={styles.dot} style={reached ? { background: l.color, boxShadow: `0 0 8px ${l.color}80` } : {}} />
              <span className={styles.mLabel} style={reached ? { color: l.color } : {}}>{l.name}</span>
              <span className={styles.mXp}>{l.min === 0 ? '0' : l.min.toLocaleString()}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
