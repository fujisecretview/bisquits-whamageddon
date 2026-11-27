import { useState } from 'react';
import { Sheet } from '../components/Sheet';
import { PlacePicker } from '../components/ui';
import { newId, useGame } from '../state/game';
import { useToast } from '../state/toast';

export function TipModal({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useGame();
  const toast = useToast();
  const [place, setPlace] = useState<string | null>(null);
  const groupCount = state.groups.length;

  const submit = () => {
    if (!place) return;
    const now = new Date();
    dispatch({
      type: 'sendTip',
      alert: { id: newId(), day: state.day, hour: now.getHours(), min: now.getMinutes(), by: 'Tu', place },
    });
    onClose();
    toast(`Avviso inviato a ${groupCount} gruppi.`);
  };

  return (
    <Sheet
      title="Avvisa i colleghi"
      subtitle={`Last Christmas sta suonando. Dove? L'avviso arriva a tutti i tuoi gruppi (${groupCount}).`}
      onClose={onClose}
      actions={
        <button className="go" type="button" disabled={!place} onClick={submit}>
          Invia avviso
        </button>
      }
    >
      <PlacePicker value={place} onChange={setPlace} />
    </Sheet>
  );
}
