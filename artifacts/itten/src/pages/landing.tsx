import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { useRegisterWebinar } from "@workspace/api-client-react";
import logoBlack from "@/assets/itten-black.png";
import franciscoPhoto from "@/assets/francisco-del-campo.png";
import { getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";
import { CountrySelect } from "@/components/country-select";
import { WhatsAppContact } from "@/components/whatsapp-contact";
import { MusicPlayer } from "@/components/music-player";
import { prepareWhatsAppConfirmation, buildWhatsAppConfirmationUrl } from "@/lib/whatsapp";

function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${inView ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function Logo({ white = false, className = "" }: { white?: boolean; className?: string }) {
  return (
    <span
      role="img"
      aria-label="Itten"
      className={`logo ${white ? "logo-white" : ""} ${className}`}
      style={{ ["--src" as string]: `url(${logoBlack})` }}
    />
  );
}

const DATE_LINE = "Terça-feira, 24 de novembro de 2026, às 19h30 (horário de São Paulo)";

const PATHS = [
  {
    n: "01",
    title: "Relacionamento e reativação de ex-pacientes",
    tags: ["CRM", "Agentes de IA", "Automações", "Sistema AI Videoreach"],
  },
  {
    n: "02",
    title: "Indicações de pacientes, colegas e amigos",
    tags: ["CRM", "Agentes de IA", "Automações", "Sistemas de recompensa"],
  },
  {
    n: "03",
    title: "Captação orgânica pelo site e pelas redes sociais",
    tags: ["SEO", "GEO", "AEO", "Social selling", "Criativos com IA", "Agentes de IA", "Automações"],
  },
  {
    n: "04",
    title: "Captação por anúncios digitais",
    tags: ["Google Ads", "Meta Ads", "TikTok Ads", "IA para anúncios", "Criativos com IA", "Automações"],
  },
];

const AUDIENCE = ["Médicos", "Biomédicos", "Gestores de clínicas", "Dentistas", "Fisioterapeutas", "Psicólogos", "Nutricionistas", "Enfermeiros", "Esteticistas", "Todos os profissionais de saúde"];

function Header() {
  return (
    <header className="absolute inset-x-0 top-0 z-20 text-[var(--paper)]">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-5 md:px-10">
        <a href="#top" aria-label="Itten — início" data-testid="link-home">
          <Logo white className="w-40 md:w-56" />
        </a>
        <WhatsAppContact className="f-mono text-xs underline-offset-4 hover:underline md:text-sm" />
      </div>
    </header>
  );
}

function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoPaused, setVideoPaused] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyPreference = () => {
      if (preference.matches) videoRef.current?.pause();
    };
    applyPreference();
    preference.addEventListener("change", applyPreference);
    return () => preference.removeEventListener("change", applyPreference);
  }, []);

  return (
    <section id="top" className="relative overflow-hidden bg-[var(--verm)] text-[var(--paper)]">
      {/* The orange mask stays above the film and below all text. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          tabIndex={-1}
          onPlay={() => setVideoPaused(false)}
          onPause={() => setVideoPaused(true)}
          onLoadedData={() => {
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) videoRef.current?.pause();
          }}
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src={`${import.meta.env.BASE_URL}api/webinar/hero-video`} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[var(--verm)] opacity-50" />
        <div className="absolute bottom-0 left-0 h-[38%] w-[46%] bg-[var(--ink)] opacity-[.06]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(246,242,234,.18)_1px,transparent_1px)] bg-[size:12.5%_100%]" />
      </div>
      <div className="relative mx-auto flex min-h-[100dvh] max-w-[1440px] flex-col justify-center px-5 pb-10 pt-40 sm:pt-28 md:px-10 md:pb-14">
        <Reveal>
          <p className="f-mono mb-6 text-lg uppercase md:text-2xl">Webinar gratuito · Um evento Itten · Movido Lab</p>
        </Reveal>
        <Reveal delay={80}>
          <h1 className="f-wide max-w-[13ch] text-[11vw] uppercase md:text-[7.6vw] xl:text-[112px]" data-testid="text-hero-title">
            Tecnologia para um futuro mais humano
          </h1>
        </Reveal>
        <div className="mt-10 border-t border-[var(--paper)]/60 pt-6">
          <Reveal className="max-w-5xl" delay={160}>
            <p className="f-wide text-2xl !leading-[1.2] text-[#F5E5A8] md:text-4xl">
              Como usar IA, CRM, automações e outras tecnologias para atrair mais pacientes e para cuidar melhor de quem já confia em você
            </p>
            <MusicPlayer />
          </Reveal>
        </div>
      </div>
      <button
        type="button"
        className="absolute bottom-3 left-5 z-10 border border-[var(--paper)]/60 bg-[var(--ink)]/40 px-3 py-1 text-xs text-[var(--paper)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        onClick={() => {
          const video = videoRef.current;
          if (!video) return;
          if (video.paused) void video.play().catch(() => setVideoPaused(true));
          else video.pause();
        }}
        aria-label={videoPaused ? "Reproduzir vídeo de fundo" : "Pausar vídeo de fundo"}
      >
        {videoPaused ? "Reproduzir vídeo" : "Pausar vídeo"}
      </button>
    </section>
  );
}

function DateStrip() {
  const items = ["24 · 11 · 2026", "19h30 São Paulo", "Online e gratuito", "Itten · Movido Lab"];
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className="overflow-hidden border-y border-[var(--ink)] bg-[var(--paper)] py-4" aria-hidden>
      <div className="marquee flex w-max gap-10 whitespace-nowrap">
        {row.map((t, i) => (
          <span key={i} className="f-wide flex items-center gap-10 text-2xl uppercase md:text-3xl">
            {t}
            <span className="inline-block h-3 w-3 bg-[var(--verm)]" />
          </span>
        ))}
      </div>
    </div>
  );
}

function Audience() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
      <div className="grid gap-10 md:grid-cols-12">
        <Reveal className="md:col-span-4">
          <p className="f-mono text-xs uppercase text-[var(--teal)]">Para quem é</p>
          <h2 className="f-wide mt-4 text-3xl uppercase md:text-4xl">
            <span className="block">Para quem é</span>
            <span className="block">de clínicas,</span>
            <span className="block">hospitais e ILPI<span className="lowercase">s</span></span>
          </h2>
        </Reveal>
        <Reveal className="md:col-span-8" delay={100}>
          <p className="max-w-2xl text-lg leading-relaxed">
            Para donos de clínicas, médicos, biomédicos, gestores, equipes de consultórios e clínicas e todos os profissionais de saúde que querem usar a tecnologia para ganhar tempo, ser encontrados e dedicar mais atenção a cada paciente.
          </p>
          <ul className="mt-8 grid grid-cols-2 auto-rows-fr gap-2 lg:grid-cols-5">
            {AUDIENCE.map((a, i) => (
              <li
                key={a}
                className={`flex min-w-0 items-center justify-center border border-[var(--ink)] px-2 py-3 text-center text-sm leading-snug ${i === AUDIENCE.length - 1 ? "bg-[var(--ink)] text-[var(--paper)]" : ""}`}
                data-testid={`text-audience-${i}`}
              >
                {a}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

function Paths() {
  return (
    <section className="bg-[var(--teal)] text-[var(--paper)]">
      <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
        <div className="grid gap-8 md:grid-cols-12">
          <Reveal className="md:col-span-7">
            <h2 className="f-wide text-[9vw] uppercase md:text-6xl">Os 4 principais caminhos para captar e manter pacientes</h2>
          </Reveal>
          <Reveal className="md:col-span-5 md:pt-3" delay={100}>
            <p className="text-lg leading-relaxed">
              Uma clínica pode trazer de volta quem já passou por ela, receber indicações, ser encontrada nas buscas e nas redes ou alcançar novos públicos com anúncios. Neste webinar, você vai ver como aplicar a tecnologia em cada caminho, do primeiro contato ao acompanhamento do paciente.
            </p>
          </Reveal>
        </div>
        <ol className="mt-16 border-t border-[var(--paper)]">
          {PATHS.map((p, i) => (
            <li key={p.n} className="group border-b border-[var(--paper)]" data-testid={`card-path-${p.n}`}>
              <Reveal delay={i * 60} className="grid gap-4 py-8 md:grid-cols-12 md:gap-8 md:py-10">
                <span className="f-wide text-5xl text-[var(--verm)] transition-transform duration-500 group-hover:translate-x-2 md:col-span-2 md:text-7xl">{p.n}</span>
                <h3 className="f-wide text-2xl uppercase leading-[1] md:col-span-4 md:text-[28px]">{p.title}</h3>
                <ul className="flex flex-wrap content-start gap-3 md:col-span-6" aria-label={`Tecnologias para ${p.title.toLowerCase()}`}>
                  {p.tags.map((t, tagIndex) => (
                    <li
                      key={t}
                      className={`f-wide max-w-full border px-4 py-3 text-lg uppercase !leading-[1.15] md:text-[22px] ${
                        [
                          "border-[#FFE588] bg-[#FFE588] text-[var(--ink)]",
                          "border-[var(--paper)] bg-[var(--paper)] text-[var(--ink)]",
                          "border-[#BFEAF0] bg-[#BFEAF0] text-[var(--ink)]",
                        ][tagIndex % 3]
                      }`}
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Speaker() {
  return (
    <section id="sobre-francisco" className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
      <div className="grid gap-10 md:grid-cols-12">
        <Reveal className="md:col-span-5">
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#4D4D4D] text-[var(--paper)]">
            <img src={franciscoPhoto} alt="Francisco del Campo, fundador da Itten" width={820} height={1024} loading="lazy" className="absolute inset-0 h-full w-full object-contain object-bottom" />
          </div>
        </Reveal>
        <Reveal className="md:col-span-7 md:pl-6" delay={100}>
          <p className="f-mono text-xs uppercase text-[var(--verm)]">Quem conduz</p>
          <h2 className="f-wide mt-4 text-4xl uppercase md:text-6xl">
            <span className="block text-[var(--teal)]">Sobre</span>
            <span className="block">Francisco</span>
            <span className="block">del Campo</span>
          </h2>
          <p className="mt-8 max-w-xl text-lg leading-relaxed">
            Fundador da Itten, Francisco Del Campo é engenheiro formado pelo ITA, com mestrado em Administração e Marketing pela FEA-USP. Atuou na GE Healthcare, na Lumenis e em outras empresas, foi professor da ESPM e tem experiência direta em gestão e marketing de clínicas médicas.
          </p>
          <dl className="mt-10 grid grid-cols-2 border-t border-[var(--ink)] text-sm">
            {[
              ["Formação", "Engenharia · ITA"],
              ["Mestrado", "Adm. e Marketing · FEA-USP"],
              ["Agência de marketing", "Itten"],
              ["Docência", "ESPM"],
            ].map(([k, v]) => (
              <div key={k} className="border-b border-[var(--ink)] py-4 pr-4">
                <dt className="f-mono text-[11px] uppercase text-[var(--teal)]">{k}</dt>
                <dd className="mt-1 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = Partial<Record<"name" | "profession" | "whatsapp" | "email" | "consent", string>>;

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="f-mono text-xs uppercase">{label}</label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-[var(--paper)] bg-[var(--ink)] inline-block px-2 py-0.5" data-testid={`error-${id}`}>
          {error}
        </p>
      )}
    </div>
  );
}

function RegistrationForm() {
  const reg = useRegisterWebinar();
  const [name, setName] = useState("");
  const [profession, setProfession] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [country, setCountry] = useState<CountryCode>("BR");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [confirmationUrl, setConfirmationUrl] = useState("");

  const validate = (): Errors => {
    const e: Errors = {};
    const n = name.trim();
    if (n.length < 2) e.name = "Informe seu nome completo.";
    else if (n.length > 160) e.name = "Nome muito longo.";
    const p = profession.trim();
    if (p.length < 2) e.profession = "Informe sua profissão.";
    else if (p.length > 120) e.profession = "Profissão muito longa.";
    const w = whatsapp.trim();
    const phone = parsePhoneNumberFromString(w, { defaultCountry: country, extract: false });
    if (!phone?.isPossible() || phone.countryCallingCode !== getCountryCallingCode(country)) {
      e.whatsapp = "Informe um celular/WhatsApp válido para o país selecionado, com código de área.";
    }
    const m = email.trim();
    if (!EMAIL_RE.test(m) || m.length > 254) e.email = "Informe um e-mail válido.";
    if (!consent) e.consent = "É preciso autorizar o contato sobre o webinar.";
    return e;
  };

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (reg.isPending) return;
    setServerError(null);
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    const data = { name: name.trim(), profession: profession.trim(), whatsapp: whatsapp.trim(), country, email: email.trim(), consent: true as const, website };
    const phone = parsePhoneNumberFromString(data.whatsapp, { defaultCountry: country, extract: false });
    const countryName = new Intl.DisplayNames(["pt-BR"], { type: "region" }).of(country) ?? country;
    const url = buildWhatsAppConfirmationUrl({
      ...data,
      country: `${countryName} (+${getCountryCallingCode(country)})`,
      whatsapp: phone?.formatInternational() ?? data.whatsapp,
    });
    const confirmation = prepareWhatsAppConfirmation(url);
    try {
      const res = await reg.mutateAsync({
        data,
      });
      if (res.success) {
        setConfirmationUrl(url);
        setDone(res.message || "Inscrição registrada.");
        confirmation.confirm();
      } else {
        confirmation.cancel();
        setServerError(res.message || "Não foi possível concluir a inscrição. Tente novamente.");
      }
    } catch {
      confirmation.cancel();
      setServerError("Não foi possível concluir a inscrição agora. Verifique sua conexão e tente novamente.");
    }
  };

  const inputCls =
    "mt-2 block w-full border-0 border-b-[1.5px] border-[var(--paper)] bg-transparent px-0 py-3 text-lg text-[var(--paper)] placeholder:text-[var(--paper)]/55 focus:outline-none focus:border-[var(--ink)] focus-visible:ring-0";

  if (done) {
    return (
      <div role="status" aria-live="polite" className="border-[1.5px] border-[var(--paper)] p-8 md:p-10" data-testid="status-success">
        <span className="flex h-14 w-14 items-center justify-center bg-[var(--paper)] text-[var(--verm)]">
          <Check className="h-7 w-7" />
        </span>
        <h3 className="f-wide mt-6 text-3xl uppercase">Inscrição confirmada</h3>
        <p className="mt-4 text-lg leading-relaxed">{done}</p>
        <p className="mt-5 text-base leading-relaxed">
          No WhatsApp, toque em Enviar para confirmar sua inscrição com o nome do webinar, a data e seus dados.
          Se a conversa não abriu, use o botão abaixo.
        </p>
        <a href={confirmationUrl} target="_blank" rel="noopener noreferrer" className="btn-sq mt-5 bg-[var(--paper)] text-[var(--ink)]" data-testid="link-whatsapp-confirmation">
          Confirmar pelo WhatsApp <ArrowRight className="h-4 w-4" />
        </a>
        <p className="f-mono mt-6 text-sm">{DATE_LINE}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-7" aria-describedby={serverError ? "form-error" : undefined}>
      <Field id="f-name" label="Nome" error={errors.name}>
        <input id="f-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="Seu nome completo" aria-invalid={!!errors.name} aria-describedby={errors.name ? "f-name-error" : undefined} maxLength={160} data-testid="input-name" />
      </Field>
      <Field id="f-profession" label="Profissão" error={errors.profession}>
        <input id="f-profession" autoComplete="organization-title" value={profession} onChange={(e) => setProfession(e.target.value)} className={inputCls} placeholder="Qual é a sua profissão?" required aria-invalid={!!errors.profession} aria-describedby={errors.profession ? "f-profession-error" : undefined} maxLength={120} data-testid="input-profession" />
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <CountrySelect value={country} onChange={setCountry} className={`${inputCls} w-full min-w-0 pr-4 text-base`} />
        <Field id="f-whatsapp" label="Celular/WhatsApp" error={errors.whatsapp}>
          <input id="f-whatsapp" type="tel" inputMode="tel" autoComplete="tel-national" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className={inputCls} placeholder={country === "BR" ? "(11) 91234-5678" : country === "PT" ? "912 345 678" : "Número com código de área"} aria-invalid={!!errors.whatsapp} aria-describedby={errors.whatsapp ? "f-whatsapp-error" : undefined} maxLength={25} data-testid="input-whatsapp" />
        </Field>
      </div>
      <Field id="f-email" label="E-mail" error={errors.email}>
        <input id="f-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="voce@clinica.com.br" aria-invalid={!!errors.email} aria-describedby={errors.email ? "f-email-error" : undefined} maxLength={254} data-testid="input-email" />
      </Field>
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="f-website">Website</label>
        <input id="f-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
          <input id="f-consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer appearance-none border-[1.5px] border-[var(--paper)] checked:bg-[var(--paper)] checked:bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23FF3716%22 stroke-width=%223.5%22><path d=%22M5 12l5 5L20 7%22/></svg>')] bg-center bg-no-repeat focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "f-consent-error" : undefined} data-testid="checkbox-consent" />
          <span>Autorizo a Itten a entrar em contato por WhatsApp e e-mail exclusivamente sobre este webinar.</span>
        </label>
        {errors.consent && (
          <p id="f-consent-error" className="mt-1.5 inline-block bg-[var(--ink)] px-2 py-0.5 text-sm font-medium" data-testid="error-f-consent">{errors.consent}</p>
        )}
      </div>
      {serverError && (
        <div id="form-error" role="alert" className="border-[1.5px] border-[var(--ink)] bg-[var(--ink)] p-4 text-sm" data-testid="status-error">
          {serverError}
        </div>
      )}
      <button type="submit" disabled={reg.isPending} className="btn-sq w-full justify-center bg-[var(--ink)] !border-[var(--ink)] py-5 text-[var(--paper)] hover:bg-[var(--paper)] hover:text-[var(--ink)] disabled:cursor-wait disabled:opacity-80" data-testid="button-submit">
        {reg.isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Enviando inscrição
          </>
        ) : (
          <>
            Quero me inscrever <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
      <p className="text-sm leading-relaxed opacity-90">
        Após o envio da inscrição, o WhatsApp abrirá com o nome do webinar, a data e seus dados em uma mensagem de confirmação pronta para você enviar.
      </p>
    </form>
  );
}

function Register() {
  return (
    <section id="inscricao" className="scroll-mt-0 bg-[var(--verm)] text-[var(--paper)]">
      <div className="mx-auto grid max-w-[1440px] gap-14 px-5 py-20 md:grid-cols-12 md:px-10 md:py-28">
        <Reveal className="md:col-span-6">
          <p className="f-mono text-xs uppercase">Participe</p>
          <h2 className="f-wide mt-4 text-[11vw] uppercase md:text-7xl">Webinar gratuito</h2>
          <p className="f-wide mt-6 text-3xl md:text-4xl">Tecnologia para um futuro mais humano</p>
          <div className="mt-10 grid grid-cols-3 border-t border-[var(--paper)]">
            {[["Terça", "24 nov"], ["Horário", "19h30"], ["Fuso", "São Paulo"]].map(([k, v]) => (
              <div key={k} className="border-b border-r border-[var(--paper)] py-4 pr-3 last:border-r-0 [&:not(:first-child)]:pl-3">
                <p className="f-mono text-[11px] uppercase opacity-90">{k}</p>
                <p className="f-wide mt-2 text-xl md:text-2xl">{v}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-base">{DATE_LINE}</p>
          <p className="f-mono mt-2 text-xs uppercase">Um evento Itten · Movido Lab</p>
        </Reveal>
        <Reveal className="md:col-span-6 md:pl-8" delay={120}>
          <RegistrationForm />
        </Reveal>
      </div>
    </section>
  );
}

function About() {
  return (
    <footer className="bg-[var(--ink)] text-[var(--paper)]">
      <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo white className="w-40 md:w-56" />
          </div>
          <div className="md:col-span-7">
            <h2 className="f-wide text-3xl uppercase md:text-4xl">Sobre a Itten</h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed opacity-90">
              A Itten é uma agência de growth marketing especializada em saúde. Atua no Brasil e em Portugal com estratégias de captação, CRM, agentes de IA, sites e conteúdo.
            </p>
            <a href="#inscricao" className="btn-sq mt-8 hover:bg-[var(--verm)] hover:!border-[var(--verm)]" data-testid="link-footer-cta">
              Quero me inscrever <ArrowRight className="h-4 w-4" />
            </a>
            <div className="mt-6">
              <WhatsAppContact className="text-sm underline-offset-4 hover:underline md:text-base" />
            </div>
          </div>
        </div>
        <div className="f-mono mt-20 flex flex-col justify-between gap-3 border-t border-[var(--paper)]/30 pt-6 text-xs uppercase opacity-80 md:flex-row">
          <span>itten.io</span>
          <span>Brasil · Portugal</span>
          <span>Itten · Movido Lab — 2026</span>
        </div>
      </div>
    </footer>
  );
}

export default function Landing() {
  return (
    <main className="min-h-[100dvh] bg-[var(--paper)] text-[var(--ink)]">
      <Header />
      <Hero />
      <DateStrip />
      <Audience />
      <Paths />
      <Speaker />
      <Register />
      <About />
      <WhatsAppContact floating />
    </main>
  );
}
