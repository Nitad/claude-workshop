import { useNotIRC } from './useNotIRC';
import { ConnectionScreen } from './components/ConnectionScreen';
import { ChatScreen } from './components/ChatScreen';
import { DisconnectedBanner } from './components/DisconnectedBanner';

function App() {
  const { state, connect, sendMessage, disconnect, reconnect } = useNotIRC();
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

  // phase === 'disconnected' — show chat history with overlay
  return (
    <>
      <ChatScreen state={state} onSend={sendMessage} onDisconnect={disconnect} />
      <DisconnectedBanner onReconnect={reconnect} />
    </>
  );
}

export default App;
