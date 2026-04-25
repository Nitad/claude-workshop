import { useNotIRC } from './useNotIRC';
import { ConnectionScreen } from './components/ConnectionScreen';
import { MessageList } from './components/MessageList';
import { MessageInput } from './components/MessageInput';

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
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', padding: '0.5rem' }}>
        <div style={{ marginBottom: '0.5rem', display: 'flex', gap: '0.5rem' }}>
          <strong>{state.nick}</strong>
          <button onClick={disconnect}>Disconnect</button>
          <button onClick={() => sendMessage('hello from ' + state.nick)}>Send test</button>
        </div>
        <MessageList messages={state.messages} ownNick={state.nick} />
        <MessageInput onSend={sendMessage} />
      </div>
    );
  }

  // phase === 'disconnected'
  return <div style={{ padding: '1rem' }}>disconnected</div>;
}

export default App;
