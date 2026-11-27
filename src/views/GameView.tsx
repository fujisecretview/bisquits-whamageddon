import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { Tap } from '../components/ui';
import { DAYS, INVITE_LINK } from '../data/seed';
import { countdown, daysSurvived, isOut, NO_ELIMINATIONS_LINES, pad, plural, when } from '../game/logic';
import { useGame } from '../state/game';
import { useToast } from '../state/toast';
import type { ModalKind } from '../App';

export function GameView({ openModal }: { openModal: (m: ModalKind) => void }) {
  const { state } = useGame();
  const toast = useToast();
  const lobby = state.day === 0;

  const invite = async () => {
    try {
      await navigator.clipboard.writeText(INVITE_LINK);
      toast(`Link copiato: ${INVITE_LINK}`);
    } catch {
      toast(`Link da condividere: ${INVITE_LINK}`);
    }
  };

  return (
    <>
      {lobby ? (
        <Lobby />
      ) : (
        <>
          <Today />
          <MyStatus onOut={() => openModal('out')} />
        </>
      )}
      <Tap icon="share" title="Chi porti con te?" text="Invita i colleghi con un link" onClick={invite} />
      {lobby ? (
        <Tap icon="warn" title="Linea di segnalazione" text="Dal 1° dicembre avvisi i tuoi gruppi da qui." disabled />
      ) : (
        <>
          <Tap
            icon="warn"
            title="Linea di segnalazione"
            text="Last Christmas sta suonando? Avvisa i tuoi gruppi."
            onClick={() => openModal('tip')}
          />
          <RecentAlerts />
        </>
      )}
      <Rules />
    </>
  );
}

function Lobby() {
  const { state } = useGame();
  const [c, setC] = useState(countdown);
  useEffect(() => {
    const t = window.setInterval(() => setC(countdown()), 30000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <section className="card">
      <p className="eyebrow ice center">Si parte tra</p>
      <div className="cd">
        <div><b>{c.d}</b><span>giorni</span></div>
        <div><b>{c.h}</b><span>ore</span></div>
        <div><b>{c.m}</b><span>min</span></div>
      </div>
      <p className="lead">Sei nella lobby. La partita sta per cominciare.</p>
      <hr />
      <p className="line">
        <b>{state.players.length}</b>
        <span className="mid">colleghi sono dentro</span>
      </p>
      <p className="line">
        <Icon name="shield" />
        <span>Hai già sentito Last Christmas? Nessun problema: sei al sicuro fino al 1° dicembre.</span>
      </p>
    </section>
  );
}

function Today() {
  const { state } = useGame();
  const list = state.players
    .filter((p) => p.out?.day === state.day)
    .sort((a, b) => a.out!.hour * 60 + a.out!.min - (b.out!.hour * 60 + b.out!.min));
  return (
    <section className="card today">
      <p className="eyebrow ice">
        Oggi · giorno {state.day} di {DAYS}
      </p>
      {list.length === 0 ? (
        <h2 className="tt">{NO_ELIMINATIONS_LINES[state.day % NO_ELIMINATIONS_LINES.length]}</h2>
      ) : (
        <>
          <h2 className="tt">{list.length === 1 ? 'Oggi è stato eliminato' : 'Oggi sono stati eliminati'}</h2>
          <ul className="tl">
            {list.map((p) => (
              <li key={p.id}>
                <b>{p.name}</b>
                <small>
                  {p.out!.place || 'Altro'} · {pad(p.out!.hour)}:{pad(p.out!.min)}
                </small>
                {p.out!.note && <em>«{p.out!.note}»</em>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function MyStatus({ onOut }: { onOut: () => void }) {
  const { state, dispatch, me } = useGame();
  const toast = useToast();

  if (isOut(me, state.day)) {
    return (
      <section className="card status">
        <span className="pill out">Out</span>
        <h2 className="status-h">Sei fuori dai giochi</h2>
        <p className="sub">
          Eliminato il {when(me)}
          {me.out!.place && ` · ${me.out!.place}`}. Hai resistito {plural(daysSurvived(me))}.
        </p>
        <button
          className="ghost"
          type="button"
          onClick={() => {
            dispatch({ type: 'undoOut' });
            toast('Eliminazione annullata. Sei di nuovo in gara.');
          }}
        >
          Annulla la mia eliminazione (solo demo)
        </button>
      </section>
    );
  }

  return (
    <section className="card status">
      <span className="pill alive">In gara</span>
      <h2 className="status-h">Ancora in piedi</h2>
      <p className="sub">Se senti la canzone, dichiaralo qui. Vale la parola.</p>
      <button className="btn-out" type="button" onClick={onOut}>
        <b>Sono out</b>
        <small>Ho sentito Last Christmas</small>
      </button>
    </section>
  );
}

function RecentAlerts() {
  const { state } = useGame();
  const alerts = state.alerts
    .filter((a) => a.day <= state.day)
    .sort((a, b) => b.day - a.day || b.hour * 60 + b.min - (a.hour * 60 + a.min))
    .slice(0, 3);
  if (!alerts.length) return null;
  return (
    <section className="card">
      <p className="eyebrow ice">Ultimi avvisi</p>
      <div className="alerts">
        {alerts.map((a) => (
          <div className="alert" key={a.id}>
            <span>
              <b>{a.by}</b> · {a.place}
            </span>
            <time>
              {a.day} dic {pad(a.hour)}:{pad(a.min)}
            </time>
          </div>
        ))}
      </div>
    </section>
  );
}

function Rules() {
  const [open, setOpen] = useState(false);
  return (
    <section className="card flush">
      <Tap icon="book" title="Il regolamento" onClick={() => setOpen((o) => !o)} expanded={open} />
      {open && (
        <div className="acc-b">
          <ul>
            <li>La sfida va dal 1° al 24 dicembre. Vince chi arriva alla fine senza sentire la canzone.</li>
            <li>Sei out se senti la versione originale di "Last Christmas" degli Wham!. Cover e remix non contano.</li>
            <li>Ti dichiari out da solo, sulla parola.</li>
            <li>In classifica conta quanto resisti. A pari giorno conta l'ora.</li>
          </ul>
          <p className="note">Bozza da concordare in ufficio.</p>
        </div>
      )}
    </section>
  );
}
