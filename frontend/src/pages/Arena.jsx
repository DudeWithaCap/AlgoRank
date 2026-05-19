import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Arena.module.css';

const TOPICS = [
  { id: 'arrays', label: 'Массивы' },
  { id: 'strings', label: 'Строки' },
  { id: 'linked-lists', label: 'Связные списки' },
  { id: 'trees', label: 'Деревья' },
  { id: 'graphs', label: 'Графы' },
  { id: 'dynamic-programming', label: 'Динамическое программирование' },
  { id: 'sorting', label: 'Сортировки' },
  { id: 'binary-search', label: 'Бинарный поиск' },
  { id: 'hash-tables', label: 'Хеш-таблицы' },
  { id: 'recursion', label: 'Рекурсия' },
];

const DIFFICULTIES = [
  { id: 'easy', label: 'Лёгкая', xp: '+30 XP', color: '#00ff88' },
  { id: 'medium', label: 'Средняя', xp: '+60 XP', color: '#f59e0b' },
  { id: 'hard', label: 'Сложная', xp: '+100 XP', color: '#ef4444' },
];

const LANGUAGES = [
  { id: 'Python', label: 'Python' },
  { id: 'JavaScript', label: 'JavaScript' },
  { id: 'Java', label: 'Java' },
  { id: 'C++', label: 'C++' },
  { id: 'Go', label: 'Go' },
];

export default function Arena() {
  const navigate = useNavigate();
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [language, setLanguage] = useState('');

  function handleStart() {
    if (!topic || !difficulty || !language) return;
    navigate('/duel', { state: { topic, difficulty, language } });
  }

  const ready = topic && difficulty && language;

  return (
    <div className={styles.page}>
      <div className={styles.topNav}>
        <button className={styles.back} onClick={() => navigate('/')}>← Главная</button>
        <div className={styles.navActions}>
          <button className={styles.navBtn} onClick={() => navigate('/leaderboard')}>🏆 Топ</button>
          <button className={styles.navBtnAccent} onClick={() => navigate('/profile')}>👤 Профиль</button>
        </div>
      </div>
      <div className={styles.header}>
        <h1 className={styles.title}>Выбери <span className={styles.accent}>дуэль</span></h1>
        <p className={styles.sub}>Настрой параметры и сразись с ИИ</p>
      </div>

      <div className={styles.sections}>
        <section className={styles.section}>
          <h2 className={styles.sectionLabel}>Тема</h2>
          <div className={styles.grid}>
            {TOPICS.map((t) => (
              <button
                key={t.id}
                className={topic === t.id ? styles.chipActive : styles.chip}
                onClick={() => setTopic(t.id)}
              >{t.label}</button>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionLabel}>Сложность</h2>
          <div className={styles.diffRow}>
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                className={difficulty === d.id ? styles.diffActive : styles.diff}
                style={difficulty === d.id ? { borderColor: d.color, color: d.color } : {}}
                onClick={() => setDifficulty(d.id)}
              >
                <span className={styles.diffLabel}>{d.label}</span>
                <span className={styles.diffXp} style={{ color: d.color }}>{d.xp}</span>
              </button>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionLabel}>Язык</h2>
          <div className={styles.langRow}>
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                className={language === l.id ? styles.langActive : styles.lang}
                onClick={() => setLanguage(l.id)}
              >{l.label}</button>
            ))}
          </div>
        </section>

        <button
          className={styles.startBtn}
          disabled={!ready}
          onClick={handleStart}
        >
          {ready ? `Начать дуэль — ${TOPICS.find(t => t.id === topic)?.label}, ${difficulty}, ${language}` : 'Выбери тему, сложность и язык'}
        </button>
      </div>
    </div>
  );
}
