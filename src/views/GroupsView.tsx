import { Icon } from '../components/Icon';
import { ResultPill, Tap } from '../components/ui';
import { duelResult, isOut } from '../game/logic';
import { useGame } from '../state/game';
import type { Route } from '../state/route';
import { useToast } from '../state/toast';
import type { ModalKind } from '../App';

export function GroupsView({ openModal, navigate }: { openModal: (m: ModalKind) => void; navigate: (r: Route) => void }) {
  const { state, me, playerById } = useGame();

  return (
    <>
      {state.notif !== 'dismissed' && <NotifCard />}

      <p className="sec">I tuoi gruppi</p>
      {state.groups.map((g) => {
        const members = g.memberIds.map(playerById);
        const alive = members.filter((p) => !isOut(p, state.day)).length;
        return (
          <Tap
            key={g.id}
            icon={{ letter: g.name.charAt(0).toUpperCase() }}
            title={g.name}
            text={state.day === 0 ? `${members.length} giocatori` : `${alive} in gara su ${members.length}`}
            onClick={() => navigate({ name: 'gruppo', id: g.id })}
          />
        );
      })}

      <p className="sec">Sfide</p>
      {state.duels.map((d) => {
        const o = playerById(d.opponentId);
        return (
          <div className="duel" key={d.id}>
            <div>
              <b>Tu contro {o.name}</b>
              <small>
                {o.team}
                {isOut(o, state.day) ? ` · out il ${o.out!.day} dic` : ' · in gara'}
              </small>
            </div>
            <ResultPill result={duelResult(me, o, state.day)} />
          </div>
        );
      })}
      <Tap icon="duel" title="Sfida un collega" text="Vince chi resiste più a lungo" onClick={() => openModal('duel')} />
    </>
  );
}

function NotifCard() {
  const { state, dispatch } = useGame();
  const toast = useToast();
  const on = state.notif === 'on';
  return (
    <section className="card">
      <p className="eyebrow ice with-ic">
        <span className="i">
          <Icon name="bell" />
        </span>
        Notifiche
      </p>
      <p className="notif-text">
        {on
          ? 'Notifiche attive. Ti avvisiamo quando un collega del gruppo cade, con il suo racconto.'
          : 'Ricevi un avviso quando un collega del tuo gruppo cade, con il suo racconto.'}
      </p>
      {!on && (
        <>
          <button
            className="btn mt12"
            type="button"
            onClick={() => {
              dispatch({ type: 'setNotif', notif: 'on' });
              toast('Notifiche attivate (nel prototipo è solo simulato).');
            }}
          >
            Attiva le notifiche
          </button>
          <button className="link" type="button" onClick={() => dispatch({ type: 'setNotif', notif: 'dismissed' })}>
            Non ora
          </button>
        </>
      )}
    </section>
  );
}
