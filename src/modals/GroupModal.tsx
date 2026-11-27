import { useState } from 'react';
import { Sheet } from '../components/Sheet';
import { ME_ID } from '../data/seed';
import { newId, useGame } from '../state/game';
import type { Route } from '../state/route';
import { useToast } from '../state/toast';

export function GroupModal({ onClose, navigate }: { onClose: () => void; navigate: (r: Route) => void }) {
  const { state, dispatch } = useGame();
  const toast = useToast();
  const [name, setName] = useState('');
  const [picked, setPicked] = useState<Set<string>>(new Set());

  const toggle = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const id = newId();
    dispatch({ type: 'createGroup', group: { id, name: trimmed, memberIds: [...picked, ME_ID] } });
    onClose();
    navigate({ name: 'gruppo', id });
    toast('Gruppo creato.');
  };

  return (
    <Sheet
      title="Nuovo gruppo"
      subtitle="Un gruppo è una mini classifica: il team, la pausa caffè, il pranzo delle 13."
      onClose={onClose}
      actions={
        <button className="go" type="button" disabled={!name.trim()} onClick={submit}>
          Crea gruppo
        </button>
      }
    >
      <label className="lbl mt" htmlFor="gname">
        Nome del gruppo
      </label>
      <input
        type="text"
        id="gname"
        maxLength={30}
        autoComplete="off"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <fieldset>
        <legend>Chi invitare</legend>
        <div className="pick">
          {state.players
            .filter((p) => p.id !== ME_ID)
            .map((p) => (
              <label key={p.id}>
                <input type="checkbox" checked={picked.has(p.id)} onChange={() => toggle(p.id)} />
                <span>{p.name}</span>
                <small>{p.team}</small>
              </label>
            ))}
        </div>
      </fieldset>
    </Sheet>
  );
}
