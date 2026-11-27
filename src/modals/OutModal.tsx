import { useState } from 'react';
import { Sheet } from '../components/Sheet';
import { PlacePicker } from '../components/ui';
import { useGame } from '../state/game';
import { useToast } from '../state/toast';

export function OutModal({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useGame();
  const toast = useToast();
  const [place, setPlace] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const submit = () => {
    if (!place) return;
    const now = new Date();
    dispatch({
      type: 'declareOut',
      out: { day: Math.max(1, state.day), hour: now.getHours(), min: now.getMinutes(), place, note: note.trim() },
    });
    onClose();
    toast('Registrato: ti sei dichiarato out.');
  };

  return (
    <Sheet
      title="Sei out?"
      subtitle="Racconta ai colleghi dove è successo."
      onClose={onClose}
      actions={
        <button className="go" type="button" disabled={!place} onClick={submit}>
          Mi dichiaro out
        </button>
      }
    >
      <PlacePicker value={place} onChange={setPlace} />
      <label className="lbl" htmlFor="note">
        Ultime parole (facoltativo)
      </label>
      <textarea
        id="note"
        maxLength={140}
        placeholder="Es. La playlist dell'ascensore, ovviamente."
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
    </Sheet>
  );
}
