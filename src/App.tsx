import { useNotIRC } from './useNotIRC';
import { ConnectionScreen } from './components/ConnectionScreen';
import { MessageList } from './components/MessageList';
import { MessageInput } from './components/MessageInput';
import { UserList } from './components/UserList';

function App() {
  const { state, connect, sendMessage, disconnect } = useNotIRC();
  const { phase } = state;

  if (phase === 'connecting' || phase === 'joining' || phase === 'join_error') {
    return (
      <ConnectionScreen
        phase={phase}
        errorReason={state.errorReason}
        initialUrl={state.url || undefined}
        initialToken={state.token || undefined}
        onConnect={connect}
      />
    );
  }

  if (phase === 'chat') {
    return (
      <div style={{ display: 'flex', height: '100vh' }}>
        <UserList users={state.users} ownNick={state.nick} />
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
          <div style={{ padding: '0.4rem 0.75rem', borderBottom: '1px solid #ccc', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <strong>{state.nick}</strong>
            <button onClick={disconnect}>Disconnect</button>
          </div>
          <MessageList messages={state.messages} ownNick={state.nick} />
          <MessageInput onSend={sendMessage} />
        </div>
      </div>
    );
  }

  // phase === 'disconnected'
  return <div style={{ padding: '1rem' }}>disconnected</div>;
}

export default App;
