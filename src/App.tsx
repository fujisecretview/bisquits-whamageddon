import { useState } from 'react';
import { BottomNav, DemoDayBar, TopBar } from './components/Chrome';
import { Icon } from './components/Icon';
import { DuelModal } from './modals/DuelModal';
import { GroupModal } from './modals/GroupModal';
import { OutModal } from './modals/OutModal';
import { TipModal } from './modals/TipModal';
import { useGame } from './state/game';
import { useHashRoute } from './state/route';
import { GameView } from './views/GameView';
import { GroupsView } from './views/GroupsView';
import { GroupView } from './views/GroupView';
import { ProfileView } from './views/ProfileView';

export type ModalKind = 'out' | 'tip' | 'group' | 'duel';

export function App() {
  const { state } = useGame();
  const { route, navigate } = useHashRoute();
  const [modal, setModal] = useState<ModalKind | null>(null);
  const close = () => setModal(null);

  let bar;
  let body;
  const group = route.name === 'gruppo' ? state.groups.find((g) => g.id === route.id) : undefined;

  if (group) {
    bar = (
      <TopBar
        title={group.name}
        left={
          <button className="ib" type="button" onClick={() => navigate({ name: 'gruppi' })}>
            <Icon name="back" />
          </button>
        }
      />
    );
    body = <GroupView group={group} />;
  } else if (route.name === 'gruppi') {
    bar = (
      <TopBar
        title="Gruppi"
        right={
          <button className="ib" type="button" onClick={() => setModal('group')}>
            <Icon name="plus" />
          </button>
        }
      />
    );
    body = <GroupsView openModal={setModal} navigate={navigate} />;
  } else if (route.name === 'profilo') {
    bar = <TopBar title="Profilo" />;
    body = <ProfileView />;
  } else {
    bar = <TopBar title="Whamageddon 2026" snow />;
    body = <GameView openModal={setModal} />;
  }

  return (
    <>
      <main className="app">
        <DemoDayBar />
        {bar}
        <div className="view">{body}</div>
      </main>
      {/* Un gruppo inesistente ricade sulla vista Gioco, quindi evidenzia quella scheda. */}
      <BottomNav route={route.name === 'gruppo' && !group ? { name: 'gioco' } : route} navigate={navigate} />
      {modal === 'out' && <OutModal onClose={close} />}
      {modal === 'tip' && <TipModal onClose={close} />}
      {modal === 'group' && <GroupModal onClose={close} navigate={navigate} />}
      {modal === 'duel' && <DuelModal onClose={close} />}
    </>
  );
}
