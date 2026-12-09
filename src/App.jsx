import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import './App.css';

export default function App() {
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState('Namaste! Main PC hoon. Aapki awaaz ka intezar hai.');
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  const speak = async (text) => {
    setMessage(text);
    try {
      if (Capacitor.isNativePlatform()) {
        await TextToSpeech.speak({ text, lang: 'hi-IN', rate: 1.0 });
      } else if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
      }
    } catch (error) {
      console.log('Speech error:', error);
    }
  };

  const startListening = async () => {
    if (listening) return;

    try {
      if (!Capacitor.isNativePlatform()) {
        await speak('Voice assistant ko Android app mein chalao.');
        return;
      }

      const permission = await SpeechRecognition.requestPermissions();

      if (permission.speechRecognition !== 'granted') {
        await speak('Microphone permission allow karo.');
        return;
      }

      setListening(true);
      setMessage('PC sun raha hai...');

      const result = await SpeechRecognition.start({
        language: 'hi-IN',
        maxResults: 1,
        popup: true
      });

      const words = result.matches?.[0];

      if (words) {
        const command = words.toLowerCase();

        if (command.includes('pc')) {
          await speak('Ji, PC sun raha hai. Aap kya karna chahte hain?');
        } else if (command.includes('hello') || command.includes('namaste')) {
          await speak('Namaste! Main aapka voice assistant PC hoon.');
        } else {
          await speak('Aapne kaha: ' + words + '. Online AI abhi connect nahi hai.');
        }
      } else {
        await speak('Awaaz samajh nahi aayi. Dobara koshish karein.');
      }
    } catch (error) {
      await speak('Voice recognition nahi chal paya. Permission check karein.');
    } finally {
      setListening(false);
    }
  };

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand"><span className="brand-icon">P</span> PC AI</div>
        <div className="status">
          <span className={online ? 'dot online' : 'dot offline'} />
          {online ? 'ONLINE' : 'OFFLINE'}
        </div>
      </header>

      <section className="hero">
        <div className="eyebrow">YOUR PERSONAL AI ASSISTANT</div>
        <h1>HELLO, I'M <span>PC</span></h1>
        <p>Your voice. Your assistant. Your world.</p>

        <button
          className={`orb-button ${listening ? 'active' : ''}`}
          onClick={startListening}
          disabled={listening}
          aria-label="Start voice assistant"
        >
          <span className="orb-ring ring-one" />
          <span className="orb-ring ring-two" />
          <span className="orb-core">
            <span className="mic">🎙️</span>
            <span className="orb-label">{listening ? 'LISTENING' : 'PC'}</span>
          </span>
        </button>

        <div className="listen-text">
          {listening ? 'I AM LISTENING...' : 'TAP TO SPEAK'}
        </div>
        <div className="message">{message}</div>
      </section>

      <section className="features">
        <div className="feature-card">
          <span>🎙️</span>
          <div><strong>VOICE</strong><small>Voice control</small></div>
        </div>
        <div className="feature-card">
          <span>🌐</span>
          <div><strong>{online ? 'ONLINE' : 'OFFLINE'}</strong><small>Connection status</small></div>
        </div>
        <div className="feature-card">
          <span>🔊</span>
          <div><strong>SMART</strong><small>Voice response</small></div>
        </div>
      </section>

      <footer>POWERED BY PC AI <span>•</span> VERSION 1.0</footer>
    </main>
  );
}
