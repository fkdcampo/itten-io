import { useRef, useState } from "react";
import { Loader2, Pause, Play } from "lucide-react";

export function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    setError(false);
    setLoading(true);
    // No source is assigned until the visitor explicitly asks to listen.
    if (!audio.getAttribute("src") || audio.error) {
      audio.src = `${import.meta.env.BASE_URL}media/quem-vai-te-encontrar-128.mp3`;
    }
    try {
      await audio.play();
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-7">
      <audio
        ref={audioRef}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => { setError(true); setLoading(false); setPlaying(false); }}
      />
      <button
        type="button"
        onClick={() => void toggle()}
        disabled={loading}
        aria-pressed={playing}
        className="inline-flex min-h-11 max-w-full items-center gap-3 border border-[var(--teal)] bg-[var(--teal)] px-4 py-3 text-left text-sm font-semibold uppercase text-white transition-colors hover:bg-[#17677D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-70 [&>svg]:shrink-0"
        data-testid="button-music"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
        {loading ? "Carregando música…" : playing ? "Pausar a música" : "Ouça a música feita para os donos de clínica"}
      </button>
      {error && <p role="alert" className="mt-2 text-sm">Não foi possível tocar a música. Tente novamente.</p>}
    </div>
  );
}
