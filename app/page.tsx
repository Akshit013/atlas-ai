"use client";

import { useEffect, useState } from "react";
import {
  Activity, ArrowUpRight, Bell, CalendarDays, ChevronDown, Clapperboard,
  Clock3, Compass, FileText, Globe2, Instagram, LayoutDashboard,
  LifeBuoy, Menu, MessageSquare, MoreHorizontal, Plus, Radio, Search,
  Send, Settings2, ShieldCheck, Sparkles, TrendingUp, WandSparkles, ImagePlus, RefreshCw, Download,
  X, Youtube, Zap
} from "lucide-react";

type Source = { title: string; url: string };
type ContentItem = { id: string; topic: string; audience: string; format: string; platform: string; output: string; createdAt: string };
type LocalHealth = { checking: boolean; reachable: boolean; installed: boolean; model: string };
type VisualStatus = { checking: boolean; reachable: boolean; checkpoints: string[]; baseUrl?: string; error?: string };
type VisualAsset = { id: string; filename: string; prompt: string; checkpoint: string; ratio: string; createdAt: string; url: string };
type Agent = { name: string; role: string; detail: string; state: "Ready" | "Standby" | "Planned"; initials: string };

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Research", icon: Compass },
  { label: "Content studio", icon: Clapperboard },
  { label: "Visual studio", icon: ImagePlus },
  { label: "Calendar", icon: CalendarDays },
  { label: "Analytics", icon: TrendingUp },
  { label: "Agents", icon: Sparkles },
  { label: "Connections", icon: Radio }
];

const agents: Agent[] = [
  { name: "Scout", role: "Research intelligence", detail: "Finds timely topics and source evidence", state: "Ready", initials: "SC" },
  { name: "Strategist", role: "Content planning", detail: "Turns research into a publishing plan", state: "Planned", initials: "ST" },
  { name: "Writer", role: "Copy and storytelling", detail: "Creates hooks, scripts and captions", state: "Planned", initials: "WR" },
  { name: "Creator", role: "Creative production", detail: "Text drafts ready; image engine uses local ComfyUI", state: "Standby", initials: "CR" },
  { name: "Publisher", role: "Distribution", detail: "Schedules content across your channels", state: "Planned", initials: "PB" },
  { name: "Analyst", role: "Performance learning", detail: "Measures results and finds patterns", state: "Planned", initials: "AN" }
];

const channels = [
  { name: "Instagram", detail: "Reels, carousels and posts", icon: Instagram },
  { name: "YouTube", detail: "Shorts and videos", icon: Youtube },
  { name: "Facebook", detail: "Pages and feed posts", icon: MessageSquare },
  { name: "X", detail: "Posts and threads", icon: X }
];

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [topic, setTopic] = useState("AI tools for content creators");
  const [audience, setAudience] = useState("Creators, founders and curious professionals");
  const [researching, setResearching] = useState(false);
  const [research, setResearch] = useState("");
  const [sources, setSources] = useState<Source[]>([]);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [localHealth, setLocalHealth] = useState<LocalHealth>({
    checking: true, reachable: false, installed: false, model: "qwen3.5:4b"
  });
  const [researchRunCount, setResearchRunCount] = useState(0);
  const [contentTopic, setContentTopic] = useState("Why creators should build an AI-powered content workflow");
  const [contentFormat, setContentFormat] = useState("carousel");
  const [contentPlatform, setContentPlatform] = useState("Instagram");
  const [contentBusy, setContentBusy] = useState(false);
  const [contentError, setContentError] = useState("");
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [activeContentId, setActiveContentId] = useState("");
  const [visualStatus, setVisualStatus] = useState<VisualStatus>({ checking: true, reachable: false, checkpoints: [] });
  const [visualPrompt, setVisualPrompt] = useState("High-end commercial product photograph of ONE single unbranded modern smartphone standing upright by itself on a minimal matte deep-violet plinth, three-quarter rear view, entire device visible, centered hero object, no other devices or people, seamless studio background blending midnight navy into rich violet with a restrained cyan rim light, elegant softbox reflections on realistic glass and machined metal, physically plausible slim device proportions and camera details, luxury technology advertising art direction, crisp edges, sharp product focus, subtle cinematic depth, generous uncluttered negative space in the upper third, photorealistic studio product photography, no lettering, no screen text, no symbols, no branding");
  const [visualNegative, setVisualNegative] = useState("person, people, human, hand, hands, fingers, arms, extra phone, second smartphone, duplicate device, multiple devices, extra objects, clutter, apple logo, brand logo, trademark, watermark, text, letters, numbers, symbols, malformed geometry, distorted perspective, unrealistic camera module, warped edges, blurry, low quality, low resolution, noise, grain");
  const [visualRatio, setVisualRatio] = useState("portrait");
  const [visualCheckpoint, setVisualCheckpoint] = useState("");
  const [visualBusy, setVisualBusy] = useState(false);
  const [visualMessage, setVisualMessage] = useState("");
  const [visualError, setVisualError] = useState("");
  const [visualJobId, setVisualJobId] = useState("");
  const [visualAssets, setVisualAssets] = useState<VisualAsset[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/content", { cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error("Could not load local drafts");
        return response.json();
      })
      .then(data => {
        if (!cancelled && Array.isArray(data.items)) {
          setContentItems(data.items);
          setActiveContentId(data.items[0]?.id || "");
        }
      })
      .catch(() => {});
    fetch("/api/research/history", { cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error("Could not load research history");
        return response.json();
      })
      .then(data => {
        if (!cancelled && Array.isArray(data.items)) setResearchRunCount(data.items.length);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const refreshVisualStatus = async () => {
      try {
        const response = await fetch("/api/visual/status", { cache: "no-store" });
        const data = await response.json();
        if (cancelled) return;
        const checkpoints = Array.isArray(data.checkpoints) ? data.checkpoints as string[] : [];
        setVisualStatus({ checking: false, reachable: Boolean(data.reachable), checkpoints, baseUrl: data.detectedUrl || data.baseUrl, error: data.error });
        setVisualCheckpoint(current => current && checkpoints.includes(current) ? current : checkpoints[0] || "");
      } catch (error) {
        if (!cancelled) setVisualStatus({
          checking: false, reachable: false, checkpoints: [],
          error: error instanceof Error ? error.message : "ComfyUI is unavailable."
        });
      }
    };
    refreshVisualStatus();
    fetch("/api/visual/assets", { cache: "no-store" })
      .then(async response => response.ok ? response.json() : { assets: [] })
      .then(data => { if (!cancelled && Array.isArray(data.assets)) setVisualAssets(data.assets); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/health", { cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error("Health check failed");
        return response.json();
      })
      .then(data => {
        if (cancelled) return;
        const local = data.localAi || {};
        setLocalHealth({
          checking: false,
          reachable: Boolean(local.reachable),
          installed: Boolean(local.installed),
          model: typeof local.model === "string" ? local.model : "qwen3.5:4b"
        });
      })
      .catch(() => {
        if (!cancelled) setLocalHealth(current => ({ ...current, checking: false, reachable: false, installed: false }));
      });
    return () => { cancelled = true; };
  }, []);

  async function runResearch() {
    setResearching(true);
    setResearch("");
    setSources([]);
    setError("");
    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          audience,
          platforms: ["Instagram", "YouTube", "Facebook", "X"]
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Research failed. Please try again.");
      setResearch(data.result || "");
      setSources(Array.isArray(data.sources) ? data.sources : []);
      setResearchRunCount(current => current + 1);
      setActive("Research");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected research error.");
    } finally {
      setResearching(false);
    }
  }

  function downloadDraft(item: ContentItem) {
    const markdown = [
      `# ${item.topic}`,
      `Platform: ${item.platform}`,
      `Format: ${item.format}`,
      `Audience: ${item.audience}`,
      `Created: ${item.createdAt}`,
      "",
      item.output
    ].join("\n");
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `atlas-${item.platform.toLowerCase()}-${item.format}-${item.id.slice(0, 8)}.md`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function generateContent() {
    setContentBusy(true);
    setContentError("");
    try {
      const response = await fetch("/api/content/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: contentTopic,
          audience,
          format: contentFormat,
          platform: contentPlatform,
          sourceContext: research
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not generate content.");
      setContentItems(current => [data.item, ...current.filter(item => item.id !== data.item.id)]);
      setActiveContentId(data.item.id);
    } catch (err) {
      setContentError(err instanceof Error ? err.message : "Unexpected content generation error.");
    } finally {
      setContentBusy(false);
    }
  }

  async function refreshVisualConnection() {
    setVisualStatus(current => ({ ...current, checking: true }));
    try {
      const response = await fetch("/api/visual/status", { cache: "no-store" });
      const data = await response.json();
      const checkpoints = Array.isArray(data.checkpoints) ? data.checkpoints as string[] : [];
      setVisualStatus({
        checking: false,
        reachable: Boolean(data.reachable),
        checkpoints,
        baseUrl: data.detectedUrl || data.baseUrl,
        error: data.error
      });
      setVisualCheckpoint(current => current && checkpoints.includes(current) ? current : checkpoints[0] || "");
    } catch (error) {
      setVisualStatus({
        checking: false,
        reachable: false,
        checkpoints: [],
        error: error instanceof Error ? error.message : "ComfyUI is unavailable."
      });
    }
  }

  async function pollVisualJob(jobId: string) {
    setVisualBusy(true);
    setVisualError("");
    setVisualJobId(jobId);
    try {
      for (let attempt = 0; attempt < 300; attempt += 1) {
        await new Promise(resolve => window.setTimeout(resolve, 2000));
        const response = await fetch("/api/visual/jobs/" + jobId, { cache: "no-store" });
        const data = await response.json();
        if (!response.ok && response.status !== 503) {
          throw new Error(data.error || "Image generation failed.");
        }
        const status = data.job?.status;
        if (status === "completed") {
          const assets = Array.isArray(data.assets) ? data.assets as VisualAsset[] : [];
          setVisualAssets(current => [...assets, ...current.filter(item => !assets.some(asset => asset.id === item.id))]);
          setVisualMessage("Image saved locally on this Mac.");
          setVisualJobId("");
          return;
        }
        if (status === "failed") throw new Error(data.error || data.job?.error || "ComfyUI could not generate the image.");
        setVisualMessage(status === "running" ? "ComfyUI is rendering your image…" : "Image queued in ComfyUI…");
        if (data.error && response.status === 503) {
          setVisualMessage("Waiting for ComfyUI…");
        }
      }
      setVisualMessage("This render is taking longer than expected. The job is still saved; select Check status to continue tracking it.");
    } catch (error) {
      setVisualError(error instanceof Error ? error.message : "Unexpected image-generation error.");
    } finally {
      setVisualBusy(false);
    }
  }

  async function generateVisual() {
    setVisualBusy(true);
    setVisualError("");
    setVisualMessage("Sending image workflow to local ComfyUI…");
    try {
      const response = await fetch("/api/visual/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: visualPrompt,
          negativePrompt: visualNegative,
          ratio: visualRatio,
          checkpoint: visualCheckpoint
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not start local image generation.");
      await pollVisualJob(data.job.id);
    } catch (error) {
      setVisualError(error instanceof Error ? error.message : "Unexpected image-generation error.");
      setVisualBusy(false);
    }
  }

  function goTo(label: string) {
    setActive(label);
    setMobileMenu(false);
    const target = document.getElementById(label.toLowerCase().replaceAll(" ", "-"));
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main className="app-shell">
      <aside className={mobileMenu ? "sidebar sidebar-open" : "sidebar"}>
        <div className="brand-lockup">
          <div className="brand-symbol"><Sparkles size={19} /></div>
          <div><strong>ATLAS</strong><span>CONTENT OPERATING SYSTEM</span></div>
          <button className="mobile-close" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={18}/></button>
        </div>
        <button className="workspace-switch">
          <div className="workspace-avatar">A</div>
          <div className="workspace-copy"><strong>Personal workspace</strong><span>Owner account</span></div>
          <ChevronDown size={15} />
        </button>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav">
          {navigation.map(item => {
            const Icon = item.icon;
            return <button key={item.label} onClick={() => goTo(item.label)} className={active === item.label ? "nav-link nav-active" : "nav-link"}>
              <Icon size={17} strokeWidth={1.8}/><span>{item.label}</span>
              {item.label === "Agents" && <span className="nav-bubble">6</span>}
            </button>;
          })}
        </nav>
        <div className="sidebar-spacer"/>
        <div className="safety-card">
          <div className="safety-icon"><ShieldCheck size={17}/></div>
          <strong>Autopilot safeguards</strong>
          <p>Publishing stays locked until official accounts and safety limits are configured.</p>
          <span><i/> SAFE MODE</span>
        </div>
        <div className="sidebar-footer">
          <button className="nav-link"><Settings2 size={17}/><span>Settings</span></button>
          <button className="nav-link"><LifeBuoy size={17}/><span>Help & documentation</span></button>
          <div className="user-profile">
            <div className="profile-avatar">AS</div>
            <div><strong>Workspace owner</strong><span>Personal plan</span></div>
            <MoreHorizontal size={17}/>
          </div>
        </div>
      </aside>
      {mobileMenu && <button className="mobile-scrim" onClick={() => setMobileMenu(false)} aria-label="Close navigation"/>}
      <section className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <button className="mobile-menu" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={19}/></button>
            <span>Workspace</span><b>/</b><strong>{active}</strong>
          </div>
          <div className="topbar-right">
            <span className={"system-status " + (localHealth.reachable && localHealth.installed ? "online" : "offline")}>
              <i/> {localHealth.checking ? "Checking Ollama" : localHealth.reachable ? localHealth.installed ? "Ollama online" : "Model not installed" : "Ollama offline"}
            </span>
            <button className="icon-button" aria-label="Search"><Search size={17}/></button>
            <button className="icon-button" aria-label="Notifications"><Bell size={17}/></button>
            <div className="top-avatar">A</div>
          </div>
        </header>
        <div className="page-content">
          <section className="welcome-row" id="overview">
            <div>
              <div className="eyebrow"><span/> YOUR PERSONAL AI CONTENT TEAM</div>
              <h1>Make good content.<br/><em>Without doing it all yourself.</em></h1>
              <p>Research, create, distribute and learn — coordinated from one command center.</p>
            </div>
            <div className="welcome-actions">
              <span className="mode-pill"><Zap size={14}/> AUTONOMY: FULL · SAFE MODE</span>
              <button className="primary-button" onClick={() => document.getElementById("research")?.scrollIntoView({ behavior: "smooth" })}><Plus size={16}/> Start with research</button>
            </div>
          </section>
          <section className="metric-grid" aria-label="Workspace metrics">
            <Metric icon={<Compass size={17}/>} label="RESEARCH RUNS" value={String(researchRunCount)} note="Saved locally on this Mac" tone="violet"/>
            <Metric icon={<FileText size={17}/>} label="CONTENT PIECES" value={String(contentItems.length)} note="Saved locally on this Mac" tone="blue"/>
            <Metric icon={<CalendarDays size={17}/>} label="SCHEDULED POSTS" value="0" note="Connect a channel to begin" tone="orange"/>
            <Metric icon={<TrendingUp size={17}/>} label="TOTAL REACH" value="—" note="Analytics not connected" tone="green"/>
          </section>
          <div className="content-grid">
            <section className="panel research-panel" id="research">
              <div className="panel-heading">
                <div className="heading-icon scout-icon"><Compass size={18}/></div>
                <div><div className="panel-kicker">AGENT 01 · LIVE WEB RESEARCH</div><h2>Scout research desk</h2><p>Give Scout a niche or question. It will return current findings, sources and content angles.</p></div>
                <span className={"ready-tag " + (localHealth.reachable && localHealth.installed ? "" : "not-ready")}>
                  <i/> {localHealth.checking ? "CHECKING" : localHealth.reachable ? localHealth.installed ? "MODEL INSTALLED" : "PULL MODEL" : "OLLAMA OFFLINE"}
                </span>
              </div>
              <div className="field-block">
                <label htmlFor="topic">TOPIC OR NICHE</label>
                <div className="topic-input-wrap"><Search size={16}/><input id="topic" value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. AI tools for small businesses"/></div>
              </div>
              <div className="field-block">
                <label htmlFor="audience">WHO ARE WE CREATING FOR?</label>
                <input className="plain-input" id="audience" value={audience} onChange={e => setAudience(e.target.value)} placeholder="Describe the target audience"/>
              </div>
              <div className="research-foot">
                <span><Globe2 size={14}/> Free web discovery · local AI inference</span>
                <button className="primary-button" onClick={runResearch} disabled={researching || topic.trim().length < 3}>
                  {researching ? <><span className="spinner"/> Researching</> : <>Run Scout <ArrowUpRight size={16}/></>}
                </button>
              </div>
              {!localHealth.checking && !localHealth.reachable && <div className="local-setup-banner">
                <strong>Start Ollama on this Mac.</strong> Open the Ollama app, then refresh this page. No API key is needed.
              </div>}
              {localHealth.reachable && !localHealth.installed && <div className="local-setup-banner">
                <strong>Local model missing.</strong> Run <code>ollama pull {localHealth.model}</code> in Terminal, then refresh.
              </div>}
              {error && <div className="error-banner">{error}</div>}
              {research && <div className="research-output">
                <div className="output-head"><div><span className="output-dot"/> RESEARCH BRIEF READY</div><button onClick={() => navigator.clipboard?.writeText(research)}>Copy brief</button></div>
                <pre>{research}</pre>
                {sources.length > 0 && <div className="source-list"><strong>Sources cited by Scout</strong>{sources.map((source, index) => <a key={source.url + index} href={source.url} target="_blank" rel="noreferrer"><span>{index + 1}</span>{source.title || source.url}<ArrowUpRight size={13}/></a>)}</div>}
              </div>}
            </section>
            <section className="panel agent-panel" id="agents">
              <div className="section-title"><div><div className="panel-kicker">YOUR DIGITAL TEAM</div><h2>Meet the agents</h2></div><button className="subtle-action" onClick={() => goTo("Agents")}>View roles <ArrowUpRight size={14}/></button></div>
              <div className="agent-stack">
                {agents.map((agent, index) => <div className="agent-item" key={agent.name}>
                  <div className={"agent-monogram agent-" + index}>{agent.initials}</div>
                  <div className="agent-copy"><strong>{agent.name}</strong><span>{agent.role}</span><small>{agent.detail}</small></div>
                  <span className={"agent-status " + agent.state.toLowerCase()}>{agent.state}</span>
                </div>)}
              </div>
            </section>
          </div>
          <section className="panel creator-workbench" id="content-studio">
            <div className="section-title">
              <div><div className="panel-kicker">AGENT 02 · LOCAL CONTENT PRODUCTION</div><h2>Creator workbench</h2><p>Generate a platform-ready draft with your local model. Drafts stay on this Mac.</p></div>
              <span className="ready-tag"><i/> LOCAL ONLY</span>
            </div>
            <div className="creator-controls">
              <div className="field-block creator-topic">
                <label htmlFor="content-topic">WHAT SHOULD WE CREATE?</label>
                <input className="plain-input" id="content-topic" value={contentTopic} onChange={e => setContentTopic(e.target.value)} placeholder="Enter a topic or content idea"/>
              </div>
              <div className="field-block">
                <label htmlFor="content-format">FORMAT</label>
                <select className="plain-input" id="content-format" value={contentFormat} onChange={e => setContentFormat(e.target.value)}>
                  <option value="carousel">Carousel</option>
                  <option value="reel">Reel / Short video script</option>
                  <option value="static">Static post concept</option>
                  <option value="thread">X thread</option>
                </select>
              </div>
              <div className="field-block">
                <label htmlFor="content-platform">PLATFORM</label>
                <select className="plain-input" id="content-platform" value={contentPlatform} onChange={e => setContentPlatform(e.target.value)}>
                  <option>Instagram</option>
                  <option>YouTube</option>
                  <option>Facebook</option>
                  <option>X</option>
                </select>
              </div>
            </div>
            <div className="creator-actions">
              <span><ShieldCheck size={14}/> No paid AI API · local Ollama inference</span>
              <button className="primary-button" onClick={generateContent} disabled={contentBusy || contentTopic.trim().length < 3 || !localHealth.reachable || !localHealth.installed}>
                {contentBusy ? <><span className="spinner"/> Creating draft</> : <>Generate draft <WandSparkles size={15}/></>}
              </button>
            </div>
            {contentError && <div className="error-banner">{contentError}</div>}
            {contentItems.length > 0 && <div className="draft-history">
              <div className="draft-history-heading"><strong>Saved drafts</strong><span>{contentItems.length} stored locally</span></div>
              {contentItems.slice(0, 5).map(item => <button key={item.id} className={activeContentId === item.id ? "draft-history-item selected" : "draft-history-item"} onClick={() => setActiveContentId(item.id)}>
                <span><b>{item.topic}</b><small>{item.platform} · {item.format} · {new Date(item.createdAt).toLocaleString()}</small></span>
                <ArrowUpRight size={14}/>
              </button>)}
              {(() => {
                const item = contentItems.find(candidate => candidate.id === activeContentId) || contentItems[0];
                return <div className="draft-output">
                  <div className="output-head"><div><span className="output-dot"/> DRAFT · {item.platform.toUpperCase()} · {item.format.toUpperCase()}</div>
                    <div className="draft-output-actions">
                      <button onClick={() => navigator.clipboard?.writeText(item.output)}>Copy draft</button>
                      <button onClick={() => downloadDraft(item)}>Download .md</button>
                    </div>
                  </div>
                  <pre>{item.output}</pre>
                </div>;
              })()}
            </div>}
          </section>

                    <section className="panel visual-workbench" id="visual-studio">
            <div className="section-title">
              <div>
                <div className="panel-kicker">AGENT 03 · LOCAL IMAGE GENERATION</div>
                <h2>Visual studio</h2>
                <p>Create actual images on your Mac with ComfyUI. No cloud image API.</p>
              </div>
              <div className="visual-heading-actions">
                <span className={"ready-tag " + (visualStatus.reachable && visualStatus.checkpoints.length ? "" : "not-ready")}>
                  <i/> {visualStatus.checking ? "CHECKING" : !visualStatus.reachable ? "COMFYUI OFFLINE" : visualStatus.checkpoints.length ? "LOCAL MODELS READY" : "ADD MODEL"}
                </span>
                <button className="subtle-action" onClick={refreshVisualConnection} disabled={visualStatus.checking}><RefreshCw size={13}/> Refresh</button>
              </div>
            </div>
            {!visualStatus.checking && !visualStatus.reachable && <div className="local-setup-banner">
              <strong>ComfyUI is not connected.</strong> Install and open ComfyUI Desktop on this Mac. ATLAS checks the local API at 127.0.0.1:8188.
              <a href="https://www.comfy.org/download" target="_blank" rel="noreferrer"> Get ComfyUI</a>
            </div>}
            {visualStatus.reachable && <div className="visual-connected-meta">
              Connected to <code>{visualStatus.baseUrl || "local ComfyUI"}</code> · {visualStatus.checkpoints.length} checkpoint{visualStatus.checkpoints.length === 1 ? "" : "s"} detected
            </div>}
            {visualStatus.reachable && !visualStatus.checkpoints.length && <div className="local-setup-banner">
              <strong>ComfyUI is running, but no checkpoint model was found.</strong> Add a compatible .safetensors checkpoint to ComfyUI&apos;s models/checkpoints folder, then refresh the model list.
            </div>}
            <div className="visual-prompt-grid">
              <div className="field-block visual-prompt-field">
                <label htmlFor="visual-prompt">DESCRIBE THE IMAGE</label>
                <textarea id="visual-prompt" className="visual-textarea" rows={4} value={visualPrompt} onChange={event => setVisualPrompt(event.target.value)} placeholder="Describe subject, style, lighting, composition and palette…"/>
              </div>
              <div className="field-block">
                <label htmlFor="visual-ratio">ASPECT RATIO</label>
                <select id="visual-ratio" className="plain-input" value={visualRatio} onChange={event => setVisualRatio(event.target.value)}>
                  <option value="portrait">Portrait · 4:5 post</option>
                  <option value="story">Vertical · 9:16 story/reel</option>
                  <option value="square">Square · 1:1</option>
                  <option value="landscape">Landscape · 3:2</option>
                </select>
              </div>
              <div className="field-block">
                <label htmlFor="visual-checkpoint">LOCAL MODEL</label>
                <select id="visual-checkpoint" className="plain-input" value={visualCheckpoint} onChange={event => setVisualCheckpoint(event.target.value)} disabled={!visualStatus.checkpoints.length}>
                  {visualStatus.checkpoints.length ? visualStatus.checkpoints.map(name => <option key={name} value={name}>{name}</option>) : <option value="">No model installed</option>}
                </select>
              </div>
            </div>
            <details className="visual-advanced">
              <summary>Negative prompt and advanced settings</summary>
              <div className="field-block">
                <label htmlFor="visual-negative">WHAT TO AVOID</label>
                <textarea id="visual-negative" className="visual-textarea" rows={2} value={visualNegative} onChange={event => setVisualNegative(event.target.value)}/>
              </div>
              <p>ATLAS automatically selects SD 1.5 or SDXL conditioning and dimensions based on the selected checkpoint. SDXL uses a 28–32 step, M4-conscious profile. Avoid long negative prompts on photorealistic XL models.</p>
            </details>
            <div className="visual-actions">
              <span><ShieldCheck size={14}/> Generated images are saved in data/media/images on this Mac.</span>
              <div className="visual-action-buttons">
                {visualJobId && !visualBusy && <button className="outline-button" onClick={() => pollVisualJob(visualJobId)}><RefreshCw size={14}/> Check status</button>}
                <button className="primary-button" onClick={generateVisual} disabled={visualBusy || !visualStatus.reachable || !visualStatus.checkpoints.length || visualPrompt.trim().length < 8}>
                  {visualBusy ? <><span className="spinner"/> Generating image</> : <><ImagePlus size={15}/> Generate image</>}
                </button>
              </div>
            </div>
            {visualMessage && <div className="visual-message"><span className="output-dot"/>{visualMessage}</div>}
            {visualError && <div className="error-banner">{visualError}</div>}
            {visualAssets.length > 0 && <div className="visual-gallery">
              <div className="draft-history-heading"><strong>Generated images</strong><span>{visualAssets.length} saved locally</span></div>
              <div className="visual-gallery-grid">
                {visualAssets.slice(0, 8).map(asset => <figure className="visual-image-card" key={asset.id}>
                  <a href={asset.url} target="_blank" rel="noreferrer"><img src={asset.url} alt={asset.prompt} loading="lazy"/></a>
                  <figcaption>
                    <span>{asset.checkpoint}</span>
                    <a href={asset.url} download={asset.filename}><Download size={13}/> Save image</a>
                  </figcaption>
                </figure>)}
              </div>
            </div>}
          </section>

          <section className="panel pipeline-panel" id="production-pipeline">
            <div className="section-title">
              <div><div className="panel-kicker">FROM IDEA TO DISTRIBUTION</div><h2>Content pipeline</h2><p>One workflow for carousels, static posts, reels and shorts.</p></div>
              <button className="outline-button" onClick={() => goTo("Content studio")}><Clapperboard size={15}/> Open studio</button>
            </div>
            <div className="pipeline-steps">
              <PipelineStep number="01" icon={<Compass size={18}/>} title="Research" description="Discover timely topics" state="Available"/>
              <PipelineStep number="02" icon={<WandSparkles size={18}/>} title="Plan & write" description="Scripts, hooks and captions" state="Next up"/>
              <PipelineStep number="03" icon={<Clapperboard size={18}/>} title="Create" description="Images, carousels and video" state="Planned"/>
              <PipelineStep number="04" icon={<Send size={18}/>} title="Publish" description="Distribute to your channels" state="Locked"/>
            </div>
          </section>
          <div className="lower-grid">
            <section className="panel channels-panel" id="connections">
              <div className="section-title"><div><div className="panel-kicker">DISTRIBUTION NETWORK</div><h2>Connected channels</h2><p>Four platforms, one publishing workflow.</p></div><span className="count-pill">0 / 4</span></div>
              <div className="channel-grid">
                {channels.map(channel => { const Icon = channel.icon; return <div className="channel-card" key={channel.name}>
                  <div className="channel-mark"><Icon size={19}/></div><div><strong>{channel.name}</strong><span>{channel.detail}</span></div><span className="disconnected">Not linked</span>
                </div>; })}
              </div>
              <div className="channel-note"><ShieldCheck size={15}/> Uses official platform APIs. OAuth setup is part of the publishing milestone.</div>
            </section>
            <section className="panel activity-panel" id="calendar">
              <div className="section-title"><div><div className="panel-kicker">AUTOMATION LOG</div><h2>Recent activity</h2><p>Live agent events will appear here.</p></div><Activity size={18} className="muted-icon"/></div>
              <div className="empty-activity"><div className="empty-symbol"><Clock3 size={20}/></div><strong>No activity yet</strong><span>Run Scout to start the first task in your workspace.</span><button onClick={() => document.getElementById("research")?.scrollIntoView({ behavior: "smooth" })}>Start a research run <ArrowUpRight size={13}/></button></div>
            </section>
          </div>
          <section className="footer-strip" id="analytics">
            <div><ShieldCheck size={16}/><span><strong>Safe by default</strong> · API-based integrations, source attribution, rate limits and an emergency pause before unattended publishing.</span></div>
            <span>ATLAS AI <b>·</b> PRIVATE WORKSPACE</span>
          </section>
        </div>
      </section>
    </main>
  );
}

function Metric({ icon, label, value, note, tone }: { icon: React.ReactNode; label: string; value: string; note: string; tone: string }) {
  return <div className="metric-card"><div className="metric-top"><span className={"metric-icon " + tone}>{icon}</span><span>{label}</span></div><strong>{value}</strong><small>{note}</small></div>;
}

function PipelineStep({ number, icon, title, description, state }: { number: string; icon: React.ReactNode; title: string; description: string; state: string }) {
  return <div className="pipeline-step"><div className="step-top"><span>{number}</span><span className="step-icon">{icon}</span></div><strong>{title}</strong><p>{description}</p><small>{state}</small></div>;
}
