'use client';
import { useState, useEffect, useRef } from 'react';
import { exercises, dailyWorkouts, motivations } from '../lib/exercises';
import NotificationModal from '../components/NotificationModal';

export default function Home() {
  const [screen, setScreen] = useState('home'); // home | exercises | exercise | workout | done
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [selectedVariation, setSelectedVariation] = useState(0);
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [workoutIndex, setWorkoutIndex] = useState(0);
  const [completedToday, setCompletedToday] = useState([]);
  const [streak, setStreak] = useState(0);
  const [showNotif, setShowNotif] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);

  const today = new Date();
  const dayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1;
  const todayWorkout = dailyWorkouts[dayIndex];
  const todayExercises = todayWorkout.exercises.map(id => exercises.find(e => e.id === id)).filter(Boolean);

  useEffect(() => {
    // Load from localStorage
    const savedCompleted = JSON.parse(localStorage.getItem('fitpulse-completed-' + today.toDateString()) || '[]');
    const savedStreak = parseInt(localStorage.getItem('fitpulse-streak') || '0');
    setCompletedToday(savedCompleted);
    setStreak(savedStreak);
    setTimeout(() => setAnimateIn(true), 100);
  }, []);

  useEffect(() => {
    setAnimateIn(false);
    setTimeout(() => setAnimateIn(true), 80);
  }, [screen]);

  const toast = (msg) => {
    setToastMsg(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const completeExercise = (id) => {
    if (!completedToday.includes(id)) {
      const updated = [...completedToday, id];
      setCompletedToday(updated);
      localStorage.setItem('fitpulse-completed-' + today.toDateString(), JSON.stringify(updated));
      // Update streak
      if (updated.length === todayExercises.length) {
        const newStreak = streak + 1;
        setStreak(newStreak);
        localStorage.setItem('fitpulse-streak', newStreak.toString());
        toast('🏆 Workout voltooid! Streak: ' + newStreak + ' dagen 🔥');
      } else {
        toast('🎉 Oefening voltooid! Goed gedaan!');
      }
    }
  };

  const startWorkout = () => {
    setActiveWorkout(todayExercises);
    setWorkoutIndex(0);
    setScreen('workout');
  };

  const progress = todayExercises.length > 0
    ? (completedToday.filter(id => todayExercises.find(e => e.id === id)).length / todayExercises.length) * 100
    : 0;

  const dayNames = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'];

  const s = {
    app: {
      background: '#0A0A0F', minHeight: '100vh', maxWidth: 430,
      margin: '0 auto', position: 'relative', overflow: 'hidden',
    },
    toast: {
      position: 'fixed', top: showToast ? 20 : -80,
      left: '50%', transform: 'translateX(-50%)',
      background: 'linear-gradient(135deg, #FF6B35, #F59E0B)',
      padding: '14px 28px', borderRadius: 50,
      fontSize: 14, fontWeight: 700, zIndex: 9999,
      transition: 'top 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(255,107,53,0.5)',
      pointerEvents: 'none',
    },
  };

  if (screen === 'workout' && activeWorkout) {
    return (
      <div style={s.app}>
        <WorkoutScreen
          exercises={activeWorkout}
          index={workoutIndex}
          onNext={() => {
            completeExercise(activeWorkout[workoutIndex].id);
            if (workoutIndex < activeWorkout.length - 1) {
              setWorkoutIndex(workoutIndex + 1);
            } else {
              setScreen('done');
            }
          }}
          onBack={() => setScreen('home')}
          completed={completedToday}
          animateIn={animateIn}
        />
      </div>
    );
  }

  if (screen === 'done') {
    return (
      <div style={s.app}>
        <DoneScreen
          count={todayExercises.length}
          streak={streak}
          onHome={() => setScreen('home')}
        />
      </div>
    );
  }

  if (screen === 'exercise' && selectedExercise) {
    return (
      <div style={s.app}>
        <ExerciseDetail
          exercise={selectedExercise}
          variationIndex={selectedVariation}
          onVariation={setSelectedVariation}
          onBack={() => setScreen('exercises')}
          completed={completedToday.includes(selectedExercise.id)}
          onComplete={() => { completeExercise(selectedExercise.id); setScreen('exercises'); }}
          animateIn={animateIn}
        />
      </div>
    );
  }

  if (screen === 'exercises') {
    return (
      <div style={s.app}>
        <div style={s.toast}>{toastMsg}</div>
        <ExerciseList
          exercises={exercises}
          completed={completedToday}
          onSelect={(ex) => { setSelectedExercise(ex); setSelectedVariation(0); setScreen('exercise'); }}
          onBack={() => setScreen('home')}
          animateIn={animateIn}
        />
      </div>
    );
  }

  // HOME SCREEN
  return (
    <div style={s.app}>
      <div style={s.toast}>{toastMsg}</div>
      {showNotifModal && <NotificationModal onClose={() => setShowNotifModal(false)} />}

      {/* Hero header */}
      <div style={{
        background: 'linear-gradient(160deg, #1a0a2e 0%, #0A0A0F 65%)',
        padding: '44px 24px 28px', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: -60, right: -60, width: 220, height: 220,
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.25) 0%, transparent 70%)',
          animation: 'pulse 3s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', bottom: -40, left: -40, width: 160, height: 160,
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,107,53,0.2) 0%, transparent 70%)',
          animation: 'pulse 4s ease-in-out infinite 1.5s',
        }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative' }}>
          <div style={{ animation: animateIn ? 'slideUp 0.5s ease both' : 'none' }}>
            <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 6 }}>
              {today.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })}
            </div>
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 38, letterSpacing: 2, lineHeight: 1.1 }}>
              DAGELIJKS<br /><span style={{ color: '#FF6B35' }}>WORKOUT</span>
            </div>
          </div>
          <button
            onClick={() => setShowNotifModal(true)}
            style={{
              width: 54, height: 54, borderRadius: '50%',
              background: 'linear-gradient(135deg, #FF6B35, #F59E0B)',
              border: 'none', fontSize: 22, cursor: 'pointer',
              animation: 'glow 2s ease-in-out infinite',
              flexShrink: 0, position: 'relative',
            }}
          >🔔</button>
        </div>

        {/* Stats row */}
        <div style={{
          display: 'flex', gap: 10, marginTop: 22,
          animation: animateIn ? 'slideUp 0.5s ease 0.1s both' : 'none',
        }}>
          {[
            { label: 'Streak', value: `${streak}🔥`, color: '#FF6B35' },
            { label: 'Vandaag', value: `${completedToday.filter(id => todayExercises.find(e => e.id === id)).length}/${todayExercises.length}`, color: '#4ECDC4' },
            { label: 'Focus', value: todayWorkout.focus.split(' ')[0], color: '#A855F7' },
          ].map(stat => (
            <div key={stat.label} style={{
              flex: 1, background: 'rgba(255,255,255,0.05)', borderRadius: 14,
              padding: '12px 8px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.07)',
            }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: stat.color }}>{stat.value}</div>
              <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Motivation */}
        <div style={{
          marginTop: 16, background: 'rgba(168,85,247,0.1)',
          border: '1px solid rgba(168,85,247,0.25)', borderRadius: 14,
          padding: '12px 16px', fontFamily: 'Inter', fontSize: 13,
          color: 'rgba(255,255,255,0.8)',
          animation: animateIn ? 'slideUp 0.5s ease 0.2s both' : 'none',
        }}>
          {motivations[dayIndex % motivations.length]}
        </div>
      </div>

      <div style={{ padding: '0 24px 100px' }}>
        {/* Progress bar */}
        <div style={{ margin: '22px 0 18px', animation: animateIn ? 'slideUp 0.5s ease 0.25s both' : 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>Voortgang vandaag</span>
            <span style={{ fontFamily: 'Inter', fontSize: 13, fontWeight: 700, color: '#FF6B35' }}>{Math.round(progress)}%</span>
          </div>
          <div style={{ height: 8, background: 'rgba(255,255,255,0.08)', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${progress}%`,
              background: 'linear-gradient(90deg, #FF6B35, #F59E0B)',
              borderRadius: 4, transition: 'width 1s ease',
            }} />
          </div>
        </div>

        {/* Week days */}
        <div style={{
          display: 'flex', gap: 6, marginBottom: 26,
          animation: animateIn ? 'slideUp 0.5s ease 0.3s both' : 'none',
        }}>
          {dayNames.map((d, i) => (
            <div key={d} style={{
              flex: 1, height: 50, borderRadius: 12,
              background: i === dayIndex ? 'linear-gradient(135deg, #FF6B35, #F59E0B)' : 'rgba(255,255,255,0.04)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3,
              border: i < dayIndex ? '1px solid rgba(78,205,196,0.3)' : '1px solid transparent',
              transform: i === dayIndex ? 'scale(1.08)' : 'scale(1)',
              transition: 'transform 0.3s ease',
            }}>
              <span style={{ fontFamily: 'Inter', fontSize: 10, fontWeight: 700, color: i === dayIndex ? '#fff' : 'rgba(255,255,255,0.35)' }}>{d}</span>
              {i < dayIndex && <span style={{ fontSize: 11 }}>✓</span>}
              {i === dayIndex && <span style={{ fontSize: 10 }}>●</span>}
            </div>
          ))}
        </div>

        {/* Today's exercises */}
        <div style={{ marginBottom: 22 }}>
          <div style={{
            fontFamily: 'Inter', fontSize: 11, letterSpacing: 3, fontWeight: 700,
            color: 'rgba(255,255,255,0.35)', marginBottom: 14, textTransform: 'uppercase',
          }}>
            VANDAAG — {todayWorkout.focus}
          </div>

          {todayExercises.length === 0 ? (
            <div style={{
              textAlign: 'center', padding: '48px 20px',
              background: 'rgba(255,255,255,0.03)', borderRadius: 20,
            }}>
              <div style={{ fontSize: 52, marginBottom: 12 }}>😴</div>
              <div style={{ fontFamily: 'Inter', color: 'rgba(255,255,255,0.4)' }}>Rustdag! Geniet van je herstel.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {todayExercises.map((ex, i) => {
                const done = completedToday.includes(ex.id);
                return (
                  <div key={ex.id} style={{
                    background: done ? `${ex.color}15` : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${done ? ex.color + '50' : 'rgba(255,255,255,0.07)'}`,
                    borderRadius: 18, padding: '16px 18px',
                    display: 'flex', alignItems: 'center', gap: 14,
                    animation: animateIn ? `slideUp 0.5s ease ${0.35 + i * 0.08}s both` : 'none',
                    transition: 'all 0.3s ease',
                  }}>
                    <div style={{
                      width: 50, height: 50, borderRadius: 14, flexShrink: 0,
                      background: `${ex.color}25`, border: `2px solid ${ex.color}50`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
                    }}>{ex.emoji}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: 1 }}>{ex.name}</div>
                      <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>
                        {ex.description} • {ex.baseReps} reps
                      </div>
                    </div>
                    <div style={{
                      width: 30, height: 30, borderRadius: '50%',
                      background: done ? '#4ECDC4' : 'rgba(255,255,255,0.08)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 14, transition: 'all 0.3s ease',
                      transform: done ? 'scale(1.15)' : 'scale(1)',
                    }}>{done ? '✓' : '○'}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {todayExercises.length > 0 && (
            <button
              onClick={startWorkout}
              style={{
                width: '100%', padding: '20px', border: 'none', borderRadius: 18,
                background: 'linear-gradient(135deg, #FF6B35, #F59E0B)',
                fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: 3, color: '#fff',
                animation: 'glow 2s ease-in-out infinite', cursor: 'pointer',
                transition: 'transform 0.15s ease',
              }}
              onMouseDown={e => e.currentTarget.style.transform = 'scale(0.97)'}
              onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
              onTouchStart={e => e.currentTarget.style.transform = 'scale(0.97)'}
              onTouchEnd={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              ▶ START WORKOUT
            </button>
          )}
          <button
            onClick={() => setScreen('exercises')}
            style={{
              width: '100%', padding: '18px', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 18, background: 'rgba(255,255,255,0.05)',
              fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: 2, color: '#fff',
              cursor: 'pointer',
            }}
          >
            📋 ALLE OEFENINGEN
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── EXERCISE LIST ──────────────────────────────────────────────────────────
function ExerciseList({ exercises, completed, onSelect, onBack, animateIn }) {
  const [filter, setFilter] = useState('Alles');
  const categories = [...new Set(exercises.map(e => e.category))];
  const filtered = filter === 'Alles' ? exercises : exercises.filter(e => e.category === filter);

  return (
    <div style={{ minHeight: '100vh', background: '#0A0A0F' }}>
      <div style={{ background: 'linear-gradient(160deg, #0d0d1a 0%, #0A0A0F 100%)', padding: '44px 24px 20px' }}>
        <button onClick={onBack} style={backBtnStyle}>← Terug</button>
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 38, letterSpacing: 2, marginBottom: 4 }}>
          ALLE <span style={{ color: '#4ECDC4' }}>OEFENINGEN</span>
        </div>
        <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'rgba(255,255,255,0.35)', marginBottom: 20 }}>
          {exercises.length} oefeningen • Elk met 4 variaties
        </div>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
          {['Alles', ...categories].map(cat => (
            <button key={cat} onClick={() => setFilter(cat)} style={{
              padding: '8px 16px', borderRadius: 20, border: 'none', cursor: 'pointer',
              background: filter === cat ? '#4ECDC4' : 'rgba(255,255,255,0.07)',
              color: filter === cat ? '#000' : 'rgba(255,255,255,0.55)',
              fontFamily: 'Inter', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap',
              transition: 'all 0.2s',
            }}>{cat}</button>
          ))}
        </div>
      </div>
      <div style={{ padding: '16px 24px 100px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((ex, i) => (
          <div key={ex.id} onClick={() => onSelect(ex)} style={{
            background: 'rgba(255,255,255,0.04)', border: `1px solid ${completed.includes(ex.id) ? ex.color + '40' : 'rgba(255,255,255,0.07)'}`,
            borderRadius: 18, padding: '16px 18px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 14,
            animation: animateIn ? `slideUp 0.4s ease ${i * 0.05}s both` : 'none',
            transition: 'transform 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateX(4px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateX(0)'}
            onTouchStart={e => e.currentTarget.style.transform = 'translateX(4px)'}
            onTouchEnd={e => e.currentTarget.style.transform = 'translateX(0)'}
          >
            <div style={{
              width: 54, height: 54, borderRadius: 14, flexShrink: 0,
              background: `${ex.color}25`, border: `2px solid ${ex.color}45`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26,
            }}>{ex.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: 1 }}>{ex.name}</div>
              <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>
                {ex.category} • {ex.variations.length} variaties
              </div>
            </div>
            <span style={{ fontSize: 18, color: 'rgba(255,255,255,0.3)' }}>›</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── EXERCISE DETAIL ────────────────────────────────────────────────────────
function ExerciseDetail({ exercise: ex, variationIndex, onVariation, onBack, completed, onComplete, animateIn }) {
  const variation = ex.variations[variationIndex];
  const levels = ['●○○○', '●●○○', '●●●○', '●●●●'];

  return (
    <div style={{ minHeight: '100vh', background: '#0A0A0F' }}>
      <div style={{ background: `linear-gradient(160deg, ${ex.color}28 0%, #0A0A0F 70%)`, padding: '44px 24px 28px' }}>
        <button onClick={onBack} style={backBtnStyle}>← Terug</button>
        <div style={{ display: 'flex', gap: 18, alignItems: 'center', marginTop: 8 }}>
          <div style={{
            width: 76, height: 76, borderRadius: 22, flexShrink: 0,
            background: `${ex.color}30`, border: `3px solid ${ex.color}60`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38,
            animation: animateIn ? 'popIn 0.5s cubic-bezier(0.175,0.885,0.32,1.275) both' : 'none',
          }}>{ex.emoji}</div>
          <div style={{ animation: animateIn ? 'slideUp 0.4s ease both' : 'none' }}>
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 40, letterSpacing: 2 }}>{ex.name.toUpperCase()}</div>
            <div style={{ fontFamily: 'Inter', fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>{ex.description}</div>
          </div>
        </div>
      </div>

      <div style={{ padding: '0 24px 100px' }}>
        {/* Variations */}
        <div style={{ marginBottom: 28 }}>
          <SectionLabel>VARIATIES</SectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {ex.variations.map((v, i) => (
              <div key={i} onClick={() => onVariation(i)} style={{
                background: variationIndex === i ? `${ex.color}20` : 'rgba(255,255,255,0.04)',
                border: `2px solid ${variationIndex === i ? ex.color : 'rgba(255,255,255,0.07)'}`,
                borderRadius: 16, padding: '14px 16px', cursor: 'pointer',
                transition: 'all 0.2s ease',
                animation: animateIn ? `slideUp 0.4s ease ${i * 0.07}s both` : 'none',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, letterSpacing: 1 }}>{v.name}</div>
                    <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 3 }}>{v.desc}</div>
                  </div>
                  <div style={{ textAlign: 'right', marginLeft: 12, flexShrink: 0 }}>
                    <div style={{ fontFamily: 'Inter', fontWeight: 900, fontSize: 15, color: ex.color }}>{v.reps}</div>
                    <div style={{ fontFamily: 'monospace', fontSize: 10, color: 'rgba(255,255,255,0.25)', marginTop: 2 }}>{levels[v.level - 1]}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Steps */}
        <div style={{ marginBottom: 28 }}>
          <SectionLabel>UITVOERING</SectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {ex.steps.map((step, i) => (
              <div key={i} style={{
                display: 'flex', gap: 14, alignItems: 'flex-start',
                animation: animateIn ? `slideUp 0.4s ease ${0.28 + i * 0.06}s both` : 'none',
              }}>
                <div style={{
                  width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
                  background: `linear-gradient(135deg, ${ex.color}, ${ex.color}80)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'Inter', fontSize: 12, fontWeight: 700,
                }}>{i + 1}</div>
                <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.65)', paddingTop: 5 }}>{step}</div>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onComplete}
          style={{
            width: '100%', padding: '18px', border: 'none', borderRadius: 18, cursor: 'pointer',
            background: completed ? 'rgba(78,205,196,0.2)' : `linear-gradient(135deg, ${ex.color}, ${ex.color}bb)`,
            fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: 3, color: '#fff',
            boxShadow: completed ? 'none' : `0 8px 28px ${ex.color}50`,
            transition: 'all 0.2s',
          }}
        >
          {completed ? '✅ VOLTOOID!' : '✓ MARKEER ALS VOLTOOID'}
        </button>
      </div>
    </div>
  );
}

// ─── WORKOUT SCREEN ─────────────────────────────────────────────────────────
function WorkoutScreen({ exercises, index, onNext, onBack, completed, animateIn }) {
  const ex = exercises[index];
  const [phase, setPhase] = useState('ready'); // ready | active | rest
  const [countdown, setCountdown] = useState(3);
  const [timeLeft, setTimeLeft] = useState(ex.duration);
  const intervalRef = useRef(null);

  useEffect(() => {
    setPhase('ready');
    setCountdown(3);
    setTimeLeft(ex.duration);
  }, [index]);

  useEffect(() => {
    if (phase === 'ready') {
      let c = 3;
      const t = setInterval(() => {
        c--;
        setCountdown(c);
        if (c === 0) { clearInterval(t); setPhase('active'); }
      }, 1000);
      return () => clearInterval(t);
    }
    if (phase === 'active') {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) { clearInterval(intervalRef.current); setPhase('rest'); return 0; }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(intervalRef.current);
    }
  }, [phase]);

  const totalTime = ex.duration;
  const progress = ((totalTime - timeLeft) / totalTime) * 100;
  const circumference = 2 * Math.PI * 72;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <div style={{ minHeight: '100vh', background: '#0A0A0F', padding: '44px 24px 40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <button onClick={onBack} style={{ ...backBtnStyle, marginBottom: 0 }}>✕ Stop</button>
        <div style={{ fontFamily: 'Inter', fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>
          {index + 1} / {exercises.length}
        </div>
      </div>

      {/* Timer circle */}
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <svg width={164} height={164} style={{ transform: 'rotate(-90deg)' }}>
            <circle cx={82} cy={82} r={72} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={9} />
            <circle cx={82} cy={82} r={72} fill="none"
              stroke={ex.color} strokeWidth={9}
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.8s ease' }}
            />
          </svg>
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)', textAlign: 'center',
          }}>
            {phase === 'ready' ? (
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 64, color: ex.color, animation: 'pulse 0.5s ease infinite', lineHeight: 1 }}>{countdown}</div>
            ) : phase === 'rest' ? (
              <div style={{ fontSize: 40 }}>🏁</div>
            ) : (
              <>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 52, lineHeight: 1 }}>{timeLeft}</div>
                <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>SEC</div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Exercise */}
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div style={{ fontSize: 54, marginBottom: 10, animation: 'bounce 1.5s ease-in-out infinite' }}>{ex.emoji}</div>
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 44, letterSpacing: 2 }}>{ex.name.toUpperCase()}</div>
        <div style={{
          display: 'inline-block', marginTop: 10, padding: '10px 22px',
          background: 'rgba(255,255,255,0.05)', borderRadius: 12,
          fontFamily: 'Inter', fontSize: 14, color: 'rgba(255,255,255,0.5)',
        }}>
          {ex.baseReps} reps • {ex.description}
        </div>
      </div>

      {/* Status */}
      <div style={{
        textAlign: 'center', marginBottom: 24, fontFamily: 'Inter', fontSize: 16, fontWeight: 700,
        color: phase === 'ready' ? '#F59E0B' : phase === 'active' ? '#4ECDC4' : '#A855F7',
      }}>
        {phase === 'ready' ? 'KLAAR MAKEN...' : phase === 'active' ? 'BEZIG! 💪' : 'VOLTOOID! 🎉'}
      </div>

      <button
        onClick={onNext}
        disabled={phase === 'ready'}
        style={{
          width: '100%', padding: '20px', border: 'none', borderRadius: 18, cursor: phase === 'ready' ? 'not-allowed' : 'pointer',
          background: phase === 'rest'
            ? 'linear-gradient(135deg, #4ECDC4, #10B981)'
            : `linear-gradient(135deg, ${ex.color}, ${ex.color}bb)`,
          fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: 3, color: '#fff',
          opacity: phase === 'ready' ? 0.4 : 1, transition: 'all 0.3s ease',
          boxShadow: phase !== 'ready' ? `0 8px 28px ${ex.color}40` : 'none',
        }}
      >
        {index < exercises.length - 1 ? '▶ VOLGENDE OEFENING' : '🏆 WORKOUT AFRONDEN'}
      </button>

      {/* Progress dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
        {exercises.map((e, i) => (
          <div key={i} style={{
            width: i === index ? 22 : 8, height: 8, borderRadius: 4,
            background: i < index ? '#4ECDC4' : i === index ? ex.color : 'rgba(255,255,255,0.12)',
            transition: 'all 0.3s ease',
          }} />
        ))}
      </div>
    </div>
  );
}

// ─── DONE SCREEN ─────────────────────────────────────────────────────────────
function DoneScreen({ count, streak, onHome }) {
  return (
    <div style={{
      minHeight: '100vh', background: '#0A0A0F',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '40px 24px', textAlign: 'center',
    }}>
      <div style={{ fontSize: 96, marginBottom: 20, animation: 'popIn 0.6s cubic-bezier(0.175,0.885,0.32,1.275) both' }}>🏆</div>
      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 52, letterSpacing: 2, marginBottom: 8, animation: 'slideUp 0.5s ease 0.3s both' }}>
        WORKOUT<br /><span style={{ color: '#FF6B35' }}>VOLTOOID!</span>
      </div>
      <div style={{ fontFamily: 'Inter', fontSize: 14, color: 'rgba(255,255,255,0.4)', marginBottom: 36, animation: 'slideUp 0.5s ease 0.4s both' }}>
        Je hebt {count} oefeningen afgerond! 💪
      </div>

      <div style={{ display: 'flex', gap: 14, marginBottom: 40, animation: 'slideUp 0.5s ease 0.5s both' }}>
        <div style={{
          background: 'rgba(255,107,53,0.12)', border: '2px solid #FF6B35',
          borderRadius: 18, padding: '18px 24px', animation: 'glow 2s ease-in-out infinite',
        }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 36, color: '#FF6B35' }}>{streak}🔥</div>
          <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>STREAK DAGEN</div>
        </div>
        <div style={{
          background: 'rgba(78,205,196,0.12)', border: '2px solid #4ECDC4',
          borderRadius: 18, padding: '18px 24px',
        }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 36, color: '#4ECDC4' }}>{count * 15} kcal</div>
          <div style={{ fontFamily: 'Inter', fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>GESCHATTE KCAL</div>
        </div>
      </div>

      <button onClick={onHome} style={{
        width: '100%', maxWidth: 380, padding: '20px', border: 'none', borderRadius: 18, cursor: 'pointer',
        background: 'linear-gradient(135deg, #FF6B35, #F59E0B)',
        fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: 3, color: '#fff',
        boxShadow: '0 8px 30px rgba(255,107,53,0.5)',
        animation: 'slideUp 0.5s ease 0.6s both',
      }}>
        ← TERUG NAAR HOME
      </button>
    </div>
  );
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const backBtnStyle = {
  background: 'rgba(255,255,255,0.07)', border: 'none', color: '#fff',
  padding: '10px 18px', borderRadius: 12, cursor: 'pointer',
  fontFamily: 'Inter', fontSize: 13, marginBottom: 20, display: 'inline-block',
};

function SectionLabel({ children }) {
  return (
    <div style={{
      fontFamily: 'Inter', fontSize: 11, letterSpacing: 3, fontWeight: 700,
      color: 'rgba(255,255,255,0.3)', marginBottom: 12, textTransform: 'uppercase',
    }}>{children}</div>
  );
}
