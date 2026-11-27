import { useState } from 'react';
import { Icon } from '../components/Icon';
import { isOut, plural, TROPHIES, type TrophyContext } from '../game/logic';
import { useGame } from '../state/game';

const VISIBLE = 6;

export function ProfileView() {
  const { state, me, playerById } = useGame();
  const [showAll, setShowAll] = useState(false);

  const ctx: TrophyContext = {
    me,
    day: state.day,
    tipsSent: state.tipsSent,
    groupsCreated: state.groupsCreated,
    duels: state.duels,
    playerById,
  };
  const trophies = TROPHIES.map((t) => ({ ...t, on: t.unlocked(ctx) }));
  const unlocked = trophies.filter((t) => t.on).length;
  const visible = showAll ? trophies : trophies.slice(0, VISIBLE);

  let year: string;
  if (state.day === 0)
    year = "Prima partecipazione. A fine sfida qui trovi com'è andata. Ogni anno aggiunge una nuova scheda.";
  else if (isOut(me, state.day)) year = `Out il giorno ${me.out!.day}, dopo ${plural(me.out!.day - 1)}.`;
  else year = `In corso: ancora in piedi al giorno ${state.day}.`;

  return (
    <>
      <div>
        <div className="avatar" aria-hidden="true">
          TU
        </div>
        <span className="badge">Prima volta</span>
        <p className="handle">
          @tu
          <small>
            {me.team} · {state.groups.length} gruppi
          </small>
        </p>
      </div>

      <section className="card">
        <div className="yr">
          <b>2026</b>
          <p>{year}</p>
        </div>
      </section>

      <section className="card">
        <div className="tg">
          <h2>Trofei</h2>
          <span className="mono dim-ink">
            {unlocked} di {trophies.length}
          </span>
        </div>
        <div className="tgrid">
          {visible.map((t) => (
            <div className={`tile${t.on ? ' on' : ''}`} key={t.name}>
              <Icon name="star" />
              <b>{t.name}</b>
              <small>{t.desc}</small>
              <span className="st">{t.on ? 'Sbloccato' : 'Bloccato'}</span>
            </div>
          ))}
        </div>
        <button className="link more" type="button" onClick={() => setShowAll((s) => !s)}>
          {showAll ? 'Mostra meno' : `Vedi tutti (${trophies.length})`}
        </button>
      </section>
    </>
  );
}
