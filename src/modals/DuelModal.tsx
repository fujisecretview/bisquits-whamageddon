import { useState } from 'react';
import { Sheet } from '../components/Sheet';
import { ME_ID } from '../data/seed';
import { isOut } from '../game/logic';
import { newId, useGame } from '../state/game';
import { useToast } from '../state/toast';

export function DuelModal({ onClose }: { onClose: () => void }) {
  const { state, dispatch, playerById } = useGame();
  const toast = useToast();
  const [opp, setOpp] = useState<string | null>(null);

  const taken = new Set(state.duels.map((d) => d.opponentId));
  const options = state.players.filter((p) => p.id !== ME_ID && !isOut(p, state.day) && !taken.has(p.id));

  const submit = () => {
    if (!opp) return;
    dispatch({ type: 'addDuel', duel: { id: newId(), opponentId: opp } });
    onClose();
    toast(`Sfida lanciata contro ${playerById(opp).name}.`);
  };

  return (
    <Sheet
      title="Sfida un collega"
      subtitle="Vince chi resiste più a lungo. Puoi sfidare chi è ancora in gara."
      onClose={onClose}
      actions={
        <button className="go" type="button" disabled={!opp} onClick={submit}>
          Lancia la sfida
        </button>
      }
    >
      <fieldset>
        <legend>Avversario</legend>
        {options.length ? (
          options.map((p) => (
            <button key={p.id} type="button" className="opp" aria-pressed={opp === p.id} onClick={() => setOpp(p.id)}>
              <span>{p.name}</span>
              <small>{p.team}</small>
            </button>
          ))
        ) : (
          <div className="empty">Nessun collega disponibile da sfidare.</div>
        )}
      </fieldset>
    </Sheet>
  );
}
