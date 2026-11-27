import { DAYS, ME_ID } from '../data/seed';
import { byResistance, daysSurvived, isOut, pad, plural, when } from '../game/logic';
import type { Group } from '../game/types';
import { useGame } from '../state/game';

export function GroupView({ group }: { group: Group }) {
  const { state, playerById } = useGame();
  const members = group.memberIds.map(playerById);
  const alive = members.filter((p) => !isOut(p, state.day));
  const outs = members.filter((p) => isOut(p, state.day)).sort(byResistance);

  return (
    <>
      <section className="card">
        <p className="eyebrow ice">{state.day === 0 ? 'Lobby' : `Giorno ${state.day} di ${DAYS}`}</p>
        <p className="big">
          {alive.length}
          <span> in gara su {members.length}</span>
        </p>
      </section>

      <p className="sec">Ancora in gara</p>
      {alive.length ? (
        <div className="chips">
          {alive.map((p) => (
            <div className={`chip${p.id === ME_ID ? ' mine' : ''}`} key={p.id}>
              <b>{p.name}</b>
              <small>{p.team}</small>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty">Nessuno è rimasto in piedi.</div>
      )}

      <p className="sec">Eliminati, dal più resistente</p>
      {outs.length ? (
        <ol className="list">
          {outs.map((p, i) => (
            <li className={`row${p.id === ME_ID ? ' mine' : ''}`} key={p.id}>
              <span className="rk">{pad(alive.length + i + 1)}</span>
              <span className="nm">
                {p.name}
                <small>
                  {p.out!.place || 'Altro'} · {when(p)}
                </small>
                {p.out!.note && <em>«{p.out!.note}»</em>}
              </span>
              <span className="sv">{plural(daysSurvived(p))}</span>
            </li>
          ))}
        </ol>
      ) : (
        <div className="empty">Nessuna eliminazione. Per ora tutto tranquillo.</div>
      )}
    </>
  );
}
