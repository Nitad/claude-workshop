import { useNotIRC } from './useNotIRC';
import { ConnectionScreen } from './components/ConnectionScreen';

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
      <div style={{ padding: '1rem' }}>
        <p>chat screen (coming soon)</p>
        <button onClick={disconnect}>Disconnect</button>
        <button onClick={() => sendMessage('hello')}>Send test message</button>
      </div>
    );
  }

  // phase === 'disconnected'
  return <div style={{ padding: '1rem' }}>disconnected</div>;
}

export default App;
