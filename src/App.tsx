import { useNotIRC } from './useNotIRC';
import { ConnectionScreen } from './components/ConnectionScreen';
import { ChatScreen } from './components/ChatScreen';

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
    return <ChatScreen state={state} onSend={sendMessage} onDisconnect={disconnect} />;
  }

  // phase === 'disconnected'
  return <div style={{ padding: '1rem' }}>disconnected</div>;
}

export default App;
