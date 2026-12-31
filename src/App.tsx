import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import OrbitArt from './OrbitArt'
import CodingActivity from './CodingActivity'

const sections = ['Home', 'About', 'Projects', 'Skills', 'Contact']
const email = { label: 'Email Kamala', href: 'mailto:kamalasamanta75@gmail.com', icon: 'mail' }
const social = [
  { label: 'GitHub', href: 'https://github.com/Kamala-Samanta', icon: 'github' },
  { label: 'LeetCode', href: 'https://leetcode.com/u/samantak941/', icon: 'leetcode' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kamala-samanta', icon: 'linkedin' },
]
const resumePath = '/resume.pdf'

const iconPaths: Record<string, ReactNode> = {
  code: <><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/></>,
  terminal: <path d="m4 6 6 6-6 6m9 0h7"/>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  external: <path d="M7 17 18 6M8 6h10v10"/>,
  up: <path d="M12 20V4m-6 6 6-6 6 6"/>,
  down: <path d="M12 4v16m-6-6 6 6 6-6"/>,
  heart: <path d="M20.8 9c0 4.1-8.8 9.7-8.8 9.7S3.2 13.1 3.2 9a4.5 4.5 0 0 1 8.8-1.3A4.5 4.5 0 0 1 20.8 9Z"/>,
  compass: <><circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4z"/></>,
  sparkle: <path d="M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10Z"/>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></>,
  github: <path d="M9 19c-4 1.3-4-2-6-2.5M15 22v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.4 6.2-1.5 6.2-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6s-1.1-.4-3.7 1.4a12.9 12.9 0 0 0-6.2 0C6.3 1.2 5.2 1.6 5.2 1.6a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.2 6.3 6.2 6.7a3.4 3.4 0 0 0-.9 2.6V22"/>,
  linkedin: <><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v6m0-8v.1m4 7.9v-6m0 2a2 2 0 0 1 4 0v4"/></>,
  leetcode: <><path d="m16 3-9 9a4 4 0 0 0 0 6l2 2a4 4 0 0 0 6 0l3-3M10 9a4 4 0 0 1 5 0l2 2" stroke="#ffe59a"/><path d="M10 14h10"/></>,
  file: <><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/></>,
  download: <><path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4"/></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
}

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{iconPaths[name] ?? iconPaths.sparkle}</svg>
}

const wrap = 'mx-auto w-full max-w-[1184px] px-6 sm:px-9'
const baseButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition hover:-translate-y-0.5'
const primary = `${baseButton} bg-[linear-gradient(110deg,#d5baff,#af93fa)] text-[#211735] shadow-[0_4px_22px_#ad85ff35] hover:shadow-[0_4px_28px_#ad85ff66]`
const secondary = `${baseButton} border border-[#bea5ff42] bg-card/65 text-lavender hover:border-violet hover:bg-raised`
const panel = 'rounded-2xl border border-line bg-card/65'
const tag = 'rounded-md border border-line bg-night/65 px-2.5 py-1 font-mono text-xs text-lavender'

function SocialIcons() {
  return <div className="flex items-center gap-1" role="group" aria-label="Kamala’s contact links">
    {[email, ...social].map(link => <a
      key={link.icon}
      href={link.href}
      aria-label={link.icon === 'mail' ? link.label : `Kamala on ${link.label} (opens in a new tab)`}
      title={link.label}
      target={link.icon === 'mail' ? undefined : '_blank'}
      rel={link.icon === 'mail' ? undefined : 'noopener noreferrer'}
      className="grid size-11 place-items-center rounded-lg text-lavender hover:bg-raised"
    ><Icon name={link.icon}/></a>)}
  </div>
}

function ResumeActions() {
  const [status, setStatus] = useState<'checking' | 'ready' | 'unavailable'>('checking')
  useEffect(() => {
    const controller = new AbortController()
    async function checkResume() {
      try {
        const response = await fetch(resumePath, { method: 'HEAD', cache: 'no-cache', signal: controller.signal })
        // A host may return the HTML app shell with status 200 when the file is missing.
        const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
        if (!controller.signal.aborted) setStatus(response.ok && type === 'application/pdf' ? 'ready' : 'unavailable')
      } catch {
        if (!controller.signal.aborted) setStatus('unavailable')
      }
    }
    void checkResume()
    return () => controller.abort()
  }, [])

  const disabled = `${baseButton} cursor-not-allowed border border-line bg-panel text-muted hover:translate-y-0`
  return <div className="mt-3" role="group" aria-label="Resume">
    <div className="flex flex-wrap gap-2">
      {status === 'ready' ? <>
        <a href={resumePath} target="_blank" rel="noopener noreferrer" aria-label="View Resume (PDF, opens in a new tab)" className={secondary}><Icon name="file" size={16}/> View Resume</a>
        <a href={resumePath} download="Kamala-Samanta-Resume.pdf" className={secondary}><Icon name="download" size={16}/> Download Resume</a>
      </> : <>
        <button type="button" disabled className={disabled}><Icon name="file" size={16}/> View Resume</button>
        <button type="button" disabled className={disabled}><Icon name="download" size={16}/> Download Resume</button>
      </>}
    </div>
    {status !== 'ready' && <p role="status" className="mt-2 text-sm text-copy">{status === 'checking' ? 'Checking resume availability…' : 'Resume coming soon.'}</p>}
  </div>
}

const interests = ['Coding', 'Creativity', 'Technology', 'Nature', 'Learning']
const about = [
  { title: 'What I do', icon: 'code', color: '#d4c5ff', text: 'Building web applications and exploring full-stack development.' },
  { title: 'What I love', icon: 'heart', color: '#f5b8d0', text: 'Technology, creativity, problem-solving, and learning new things.' },
  { title: 'Currently exploring', icon: 'compass', color: '#a9e8cd', text: 'Backend engineering, AI, system design, and scalable applications.' },
]
const projects = [
  { title: 'Pixel Art Studio', color: '#d4c5ff', type: 'Creative tool', text: 'A creative pixel art editor where users can draw, experiment with colors, and create pixel masterpieces.', stack: ['Next.js', 'TypeScript', 'Canvas API'], repo: '', demo: '' },
  { title: 'ResolveHQ', color: '#a9e8cd', type: 'Support platform', text: 'An AI-powered customer support and complaint management platform designed to simplify ticket handling and communication.', stack: ['React', 'Node.js', 'Express', 'MongoDB', 'AI'], repo: '', demo: '' },
  { title: 'FoodAndReel', color: '#f5b8d0', type: 'Food discovery', text: 'A food discovery platform connecting users with hotels through engaging food reels.', stack: ['React', 'Node.js', 'Express', 'MongoDB'], repo: '', demo: '' },
]
const skills = [
  { title: 'Frontend', icon: 'code', color: '#d4c5ff', items: [['HTML','html5','5'], ['CSS','css3','3'], ['JavaScript','javascript','JS'], ['React','react','⚛'], ['Next.js','nextjs','N'], ['TypeScript','typescript','TS']] },
  { title: 'Backend', icon: 'terminal', color: '#a9e8cd', items: [['Node.js','nodejs','N'], ['Express.js','express','Ex'], ['Python','python','Py'], ['REST APIs','','↔']] },
  { title: 'Database', icon: 'compass', color: '#a9d2ff', items: [['MongoDB','mongodb','M'], ['MySQL','mysql','My']] },
  { title: 'Tools', icon: 'sparkle', color: '#f5b8d0', items: [['Git','git','G'], ['GitHub','github','GH'], ['VS Code','vscode','VS'], ['Postman','postman','P'], ['Figma','figma','F']] },
]
const journey = [
  'Started my Computer Science journey.',
  'Explored programming and problem-solving.',
  'Started building full-stack applications.',
  'Explored backend development.',
  'Currently exploring AI and system design.',
]
const pixelRows = ['000000000','001101100','012112110','012111110','011111110','001111100','000111000','000010000','000000000']
const colors = ['', '#e7a1d5', '#ffdcf0', '#b69cff', '#a9e8cd', '#ffe59a']
const initialPixels = pixelRows.join('').split('').map(Number)
const reels = ['A cozy café corner', 'Fresh from the oven', 'A sweet little detour']

function SectionTitle({ index, label, title, children }: { index: string; label: string; title: ReactNode; children?: ReactNode }) {
  return <header className="mx-auto mb-8 max-w-2xl text-center sm:mb-9">
    <div className="mb-3 flex items-center justify-center gap-3 font-mono text-xs font-semibold tracking-[.18em] text-violet uppercase sm:text-sm">
      <span className="h-px w-6 bg-violet/40" aria-hidden="true"/>{index} / {label}<span className="h-px w-6 bg-violet/40" aria-hidden="true"/>
    </div>
    <h2 className="text-[clamp(2rem,5vw,2.85rem)] leading-[1.1] font-extrabold tracking-tight">{title}</h2>
    {children && <p className="mt-4 text-sm leading-7 text-copy sm:text-[15px]">{children}</p>}
  </header>
}

function ProjectArt({ index }: { index: number }) {
  return <div aria-hidden="true" className={`relative flex h-48 items-center justify-center overflow-hidden border-b border-line sm:h-51 ${['bg-[#2b2145]','bg-[#1b3739]','bg-[#43253a]'][index]}`}>
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,#ffffff17,transparent_65%),radial-gradient(#ffffff27_1px,transparent_1px)] bg-size-[auto,14px_14px]"/>
    {index === 0 && <div className="relative w-50 -rotate-4 rounded-xl border border-[#997cc0] bg-[#21192f] p-2.5 shadow-[0_12px_22px_#120e25aa] transition duration-300 group-hover:rotate-0 group-hover:scale-105">
      <div className="mb-2 flex items-center gap-1 border-b border-line pb-2">{['bg-pink','bg-sun','bg-mint'].map(c => <i key={c} className={`size-1.5 rounded-full ${c}`}/>)}<span className="ml-2 font-mono text-xs text-lavender">pixel studio</span></div>
      <div className="flex justify-center gap-2"><div className="grid content-start gap-1">{colors.slice(1).map(c => <i key={c} className="size-2.5 rounded-xs" style={{background:c}}/>)}</div><div className="grid grid-cols-9 overflow-hidden rounded-sm bg-[#34274c]">{initialPixels.map((c,i) => <i key={i} className="size-2.5 border border-[#251c3740]" style={{background:colors[c]}}/>)}</div></div>
    </div>}
    {index === 1 && <div className="relative w-57 rotate-3 rounded-xl border border-[#73a896] bg-[#1b262d] p-3 shadow-[0_12px_22px_#102124aa] transition duration-300 group-hover:rotate-0 group-hover:scale-105">
      <div className="flex items-center gap-2 border-b border-mint/20 pb-2 font-mono text-xs font-bold text-mint"><Icon name="sparkle" size={13}/> ResolveHQ <span className="ml-auto text-copy">···</span></div>
      {['New ticket','In progress','Resolved'].map((label,i)=><div key={label} className="mt-2 flex items-center gap-2 rounded-md bg-[#26373c] px-2 py-1.5 font-mono text-xs text-copy"><span className={`size-1.5 rounded-full ${['bg-pink','bg-sun','bg-mint'][i]}`}/>{label}<span className="ml-auto h-1.5 w-5 rounded bg-mint/25"/></div>)}
    </div>}
    {index === 2 && <div className="relative flex translate-y-2 items-end gap-3 transition duration-300 group-hover:scale-105">
      {[0,1].map(i=><div key={i} className={`w-23 rounded-xl border border-[#b87c9c] bg-[#291d32] p-1.5 shadow-[0_12px_22px_#251021aa] ${i ? 'rotate-9' : '-rotate-9'}`}>
        <div className={`grid h-24 place-items-center rounded-lg ${i ? 'bg-[#66513d]' : 'bg-[#74495b]'}`}><span className="grid size-14 place-items-center rounded-full border-4 border-[#edceb5] bg-[#fff1d6] text-2xl">{i ? '🥐' : '🍜'}</span></div>
        <div className="mt-1.5 flex items-center justify-between font-mono text-xs text-pink"><span>{i ? 'Bites' : 'Reels'}</span><Icon name="heart" size={12}/></div>
      </div>)}
    </div>}
  </div>
}

type Modal = { kind: 'demo' | 'repo'; index: number }

function Demo({ index }: { index: number }) {
  const [pixels,setPixels] = useState(initialPixels)
  const [color,setColor] = useState(3)
  const [ticket,setTicket] = useState(false)
  const [reel,setReel] = useState(0)
  const [liked,setLiked] = useState<number[]>([])
  return <div className="mt-5 rounded-xl border border-line bg-night p-4">
    {index === 0 && <>
      <div className="mb-3 flex flex-wrap items-center gap-1">
        {colors.slice(1).map((c,i)=><button key={c} type="button" onClick={()=>setColor(i+1)} aria-label={['Pink','Light pink','Lavender','Mint','Yellow'][i]} aria-pressed={color===i+1} className="grid size-11 place-items-center rounded-lg border border-transparent aria-pressed:border-lavender"><span className="size-5 rounded" style={{background:c}}/></button>)}
        <button type="button" className="ml-auto min-h-11 px-2 text-sm text-lavender underline" onClick={()=>setPixels(initialPixels)}>Reset</button>
      </div>
      <div aria-label="Pixel canvas" className="mx-auto grid max-w-99 grid-cols-9 overflow-hidden rounded-lg border border-line">{pixels.map((c,i)=><button key={i} type="button" onClick={()=>setPixels(pixels.map((p,j)=>i===j?(c===color?0:color):p))} aria-label={`Paint row ${Math.floor(i/9)+1}, column ${i%9+1}`} className="aspect-square border border-[#a88ed12e] hover:brightness-125 focus-visible:z-10 focus-visible:outline-offset-[-2px]" style={{background:colors[c] || '#292039'}}/>)}</div>
    </>}
    {index === 1 && <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-semibold">#014 · Update delivery address</p><p className="mt-1 text-sm text-mint" role="status">{ticket ? 'Resolved' : 'In progress'}</p></div><button type="button" className={secondary} onClick={()=>setTicket(!ticket)}>{ticket ? 'Reopen ticket' : 'Resolve ticket'}</button></div>}
    {index === 2 && <div className="text-center"><div className="mb-4 grid h-28 place-items-center rounded-xl bg-raised text-5xl" aria-hidden="true">{['☕','🥐','🍰'][reel]}</div><p className="mb-3 font-semibold" aria-live="polite">{reels[reel]}</p><div className="flex flex-wrap justify-center gap-2"><button type="button" aria-pressed={liked.includes(reel)} className={secondary} onClick={()=>setLiked(liked.includes(reel)?liked.filter(i=>i!==reel):[...liked,reel])}><Icon name="heart"/>{liked.includes(reel)?'Liked':'Like'}</button><button type="button" className={primary} onClick={()=>setReel((reel+1)%reels.length)}>Next reel <Icon name="arrow"/></button></div></div>}
  </div>
}

export default function App() {
  const [active,setActive] = useState('home')
  const [menu,setMenu] = useState(false)
  const [modal,setModal] = useState<Modal | null>(null)
  const [hearted,setHearted] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const navButton = useRef<HTMLButtonElement>(null)

  useEffect(()=>{
    const update = () => {
      const visible = [...sections].reverse().find(label=>(document.getElementById(label.toLowerCase())?.getBoundingClientRect().top ?? Infinity) <= 150)
      setActive((visible ?? 'Home').toLowerCase())
    }
    update()
    window.addEventListener('scroll',update,{passive:true})
    window.addEventListener('resize',update)
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries=>entries.forEach(entry=>{
      if (entry.isIntersecting) {
        entry.target.classList.add('motion-safe:animate-enter')
        observer?.unobserve(entry.target)
      }
    }),{threshold:.12})
    document.querySelectorAll('[data-reveal]').forEach(el=>observer?.observe(el))
    return ()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update);observer?.disconnect()}
  },[])

  useEffect(()=>{
    if (modal && !dialog.current?.open) dialog.current?.showModal()
    if (!modal && dialog.current?.open) dialog.current.close()
  },[modal])

  const modalProject = modal ? projects[modal.index] : null

  return <>
    <a href="#main" className="sr-only z-50 rounded-lg bg-lavender px-5 py-3 text-night focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
    <div className={`${wrap} sticky top-0 z-30 pt-4 sm:pt-5`}>
      <nav aria-label="Main navigation" onKeyDown={e=>{if(e.key==='Escape'&&menu){setMenu(false);navButton.current?.focus()}}} className="relative flex min-h-16 items-center justify-between rounded-2xl border border-[#bea5ff2e] bg-[#211c32e8] px-3 shadow-[0_6px_32px_#100e1940] backdrop-blur-xl sm:px-4">
        <a href="#home" onClick={()=>setMenu(false)} className="inline-flex min-h-11 items-center gap-2.5 rounded-lg font-mono text-[15px] font-bold tracking-tight text-ink"><span className="grid size-9 place-items-center rounded-xl border border-violet/35 bg-[#392a55] text-lavender"><Icon name="terminal" size={19}/></span>kamala<span className="-ml-2.5 text-violet">.dev</span></a>
        <button ref={navButton} type="button" aria-label={menu?'Close navigation':'Open navigation'} aria-expanded={menu} aria-controls="nav-links" className="grid size-11 place-items-center rounded-lg text-lavender hover:bg-raised lg:hidden" onClick={()=>setMenu(!menu)}><Icon name={menu?'close':'menu'} size={22}/></button>
        <div id="nav-links" className={`${menu?'flex':'hidden'} absolute inset-x-0 top-[calc(100%+8px)] max-h-[calc(100dvh-6rem)] flex-col gap-1 overflow-y-auto rounded-2xl border border-line bg-panel p-2 lg:static lg:flex lg:max-h-none lg:flex-row lg:items-center lg:overflow-visible lg:border-0 lg:bg-transparent lg:p-0`}>
          {sections.map(label=>{const id=label.toLowerCase();return <a className={`flex min-h-11 items-center rounded-lg px-3.5 text-sm font-medium transition hover:bg-raised hover:text-lavender ${active===id?'bg-[#35294c] text-lavender':'text-copy'}`} aria-current={active===id?'location':undefined} key={id} href={`#${id}`} onClick={()=>{if(menu) navButton.current?.focus();setMenu(false);setActive(id)}}>{label}</a>})}
          <div className="mt-1 border-t border-line pt-1 lg:mt-0 lg:ml-2 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-2"><SocialIcons/></div>
        </div>
      </nav>
    </div>
    <main id="main" tabIndex={-1} className="overflow-clip">
      <section id="home" className="relative isolate scroll-mt-24 border-b border-line bg-[radial-gradient(ellipse_at_78%_45%,#36234e4d,transparent_53%)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(#c2a5ef2b_1px,transparent_1px)] bg-size-[31px_31px] [mask-image:radial-gradient(ellipse_at_84%_51%,black,transparent_75%)]"/>
        <div className={`${wrap} relative grid items-center gap-6 pt-14 pb-7 md:grid-cols-[1.02fr_1fr] md:gap-1 md:pt-13 md:pb-9 lg:min-h-[550px] lg:pt-15 lg:pb-13`}>
          <div className="relative z-10">
            <p className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-[#bea5ff36] bg-[#2c2343] px-3.5 py-2 font-mono text-xs leading-5 text-lavender sm:text-[13px]"><span className="text-sun" aria-hidden="true">✦</span> Welcome to my little corner of the internet</p>
            <h1 className="mb-4 text-[clamp(2.9rem,7vw,4.95rem)] leading-[.99] font-black tracking-[-.05em]">Hey, I&apos;m <span className="bg-[linear-gradient(106deg,#ddc7ff_5%,#b69cff_65%,#ecaedf)] bg-clip-text text-transparent">Kamala!</span><svg aria-hidden="true" viewBox="0 0 34 36" className="ml-2 inline-block h-[.49em] w-[.46em] align-[.34em] text-sun"><path d="M14 3q1 11 12 12-11 1-12 12-1-11-12-12Q13 14 14 3ZM28 20q.5 6 6 6-5.5.5-6 6-.5-5.5-6-6 5.5 0 6-6Z" fill="currentColor"/></svg></h1>
            <p className="mb-3 max-w-[29rem] font-display text-[clamp(1.28rem,2.6vw,1.76rem)] leading-[1.24] font-extrabold text-ink">I build things for the web and love figuring out how things work.</p>
            <p className="max-w-[29rem] text-[15px] leading-7 text-copy">I&apos;m a Computer Science student passionate about software development, backend engineering, and exploring new technologies. I enjoy turning ideas into meaningful projects and learning something new along the way.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#projects" className={`${primary} min-h-12 px-5`}>Explore My Work <Icon name="arrow"/></a>
              <a href="#contact" className={`${secondary} min-h-12 px-5`}>Let&apos;s Connect <Icon name="heart" size={17}/></a>
            </div>
            <ResumeActions/>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-mint/20 bg-mint/7 px-3 py-1.5 font-mono text-xs text-mint"><span className="size-1.5 rounded-full bg-mint shadow-[0_0_8px_#a9e8cd99]" aria-hidden="true"/>Currently building &amp; learning</div>
          </div>
          <div className="relative mx-auto w-full max-w-[550px] pb-7">
            <OrbitArt/>
            <p className="absolute inset-x-0 bottom-8 flex items-center justify-center gap-2 text-center font-mono text-xs text-lavender"><span className="text-violet" aria-hidden="true">✧</span> Computer Science Student · Full-Stack Developer · Curious Builder <span className="text-violet" aria-hidden="true">✧</span></p>
          </div>
          <a href="#about" aria-label="Scroll to About" className="absolute bottom-1 left-1/2 hidden size-11 -translate-x-1/2 place-items-center rounded-full text-violet hover:bg-raised sm:grid"><Icon name="down" size={17}/></a>
        </div>
      </section>

      <section id="about" className={`${wrap} scroll-mt-23 py-13 sm:py-15`} data-reveal>
        <SectionTitle index="01" label="About me" title={<>Get to know me a little <span className="text-pink">♡</span></>}>
          I&apos;m Kamala Samanta, a Computer Science student who enjoys building web applications, exploring backend technologies, and understanding how software works behind the scenes. I love experimenting with ideas, solving problems, and bringing creative projects to life.
        </SectionTitle>
        <div className="grid gap-4 md:grid-cols-3">
          {about.map(item=><article key={item.title} className={`${panel} p-5 transition hover:-translate-y-1 hover:border-[#bea5ff88] sm:p-6`}><div className="mb-4 grid size-10 place-items-center rounded-xl border border-current/20 bg-current/9" style={{color:item.color}}><Icon name={item.icon} size={21}/></div><h3 className="mb-1.5 text-xl font-extrabold" style={{color:item.color}}>{item.title}</h3><p className="text-sm leading-6 text-copy">{item.text}</p></article>)}
        </div>
        <ul aria-label="Interests" className="mt-6 flex flex-wrap justify-center gap-2">{interests.map((item,i)=><li key={item} className={`${tag} px-3 py-1.5`}><span aria-hidden="true" className="mr-2 text-violet">{['⌘','✦','⌁','❀','✎'][i]}</span>{item}</li>)}</ul>
      </section>

      <section id="projects" className="scroll-mt-22 border-y border-line bg-panel/65 py-15 sm:py-18">
        <div className={wrap} data-reveal>
          <SectionTitle index="02" label="Selected projects" title={<>Things I&apos;ve been building <span className="text-sun">✧</span></>}>A few ideas I&apos;ve turned into things you can explore.</SectionTitle>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((item,i)=><article key={item.title} className={`${panel} group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-[#bea5ff88] hover:shadow-[0_10px_35px_#9f77ff20]`}>
              <ProjectArt index={i}/>
              <div className="flex flex-1 flex-col p-5">
                <p className="mb-2 font-mono text-xs tracking-wider uppercase" style={{color:item.color}}>0{i+1} / {item.type}</p>
                <h3 className="mb-2 text-2xl font-black">{item.title}</h3>
                <p className="mb-4 text-sm leading-6 text-copy">{item.text}</p>
                <ul aria-label={`${item.title} technology stack`} className="mb-5 flex flex-wrap gap-1.5">{item.stack.map(tech=><li key={tech} className={tag}>{tech}</li>)}</ul>
                <div className="mt-auto flex flex-wrap gap-2">
                  {item.repo ? <a href={item.repo} className={secondary}><Icon name="github" size={16}/> GitHub</a> : <button type="button" className={secondary} aria-label={`${item.title} GitHub repository`} onClick={()=>setModal({kind:'repo',index:i})}><Icon name="github" size={16}/> GitHub</button>}
                  {item.demo ? <a href={item.demo} className={primary}>Live demo <Icon name="external" size={15}/></a> : <button type="button" aria-label={`${item.title} demo preview`} className={`${baseButton} border border-transparent bg-[#382c50] text-lavender hover:border-violet`} onClick={()=>setModal({kind:'demo',index:i})}>Demo preview <Icon name="external" size={15}/></button>}
                </div>
              </div>
            </article>)}
          </div>
        </div>
      </section>

      <section id="skills" className={`${wrap} scroll-mt-22 py-15 sm:py-18`} data-reveal>
        <SectionTitle index="03" label="Skills" title={<>My developer toolbox <span aria-hidden="true">🧰</span></>}>The languages, libraries, and tools I reach for when I build.</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {skills.map(group=><article key={group.title} className={`${panel} p-5`}><h3 style={{color:group.color}} className="mb-4 flex items-center gap-2 text-xl font-extrabold"><Icon name={group.icon}/>{group.title}</h3><ul className="flex flex-wrap gap-2">{group.items.map(([label,slug,glyph])=><li key={label} className="flex items-center gap-2 rounded-lg border border-line bg-night/60 px-2.5 py-1.5 text-sm text-copy transition hover:-translate-y-0.5 hover:border-violet hover:text-ink"><span className="relative grid size-4 shrink-0 place-items-center font-mono text-xs font-bold" style={{color:group.color}}><span aria-hidden="true">{glyph}</span>{slug && <img alt="" loading="lazy" className={`absolute inset-0 size-4 rounded-xs bg-night ${['github','express','nextjs'].includes(slug)?'invert':''}`} src={`https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${slug}/${slug}-original.svg`} onError={e=>{e.currentTarget.hidden=true}}/>}</span>{label}</li>)}</ul></article>)}
        </div>
      </section>

      <section className="border-y border-line bg-panel/65 py-15 sm:py-18">
        <div className={wrap} data-reveal>
          <SectionTitle index="04" label="Learning journey" title="My journey so far">From my first programming exercises to exploring how larger systems work.</SectionTitle>
          <ol className="relative mx-auto max-w-xl space-y-3 pl-8 before:absolute before:top-6 before:bottom-6 before:left-[7px] before:w-px before:bg-linear-to-b before:from-violet before:to-mint">
            {journey.map((step,i)=><li key={step} className={`${panel} relative flex flex-wrap items-center gap-x-4 gap-y-1 p-4 sm:px-5`}><span className={`absolute top-6 -left-[33px] size-4 -translate-y-1/2 rounded-full border-[3px] border-panel shadow-[0_0_12px_currentColor] ${i===4?'bg-mint text-mint':'bg-violet text-violet'}`} aria-hidden="true"/><span className="font-mono text-xs tracking-wider text-violet">0{i+1}</span><span className="text-sm font-medium text-ink">{step}</span>{i===4 && <span className="rounded-full bg-mint/10 px-2 py-1 font-mono text-xs text-mint">Now</span>}</li>)}
          </ol>
        </div>
      </section>

      <section className={`${wrap} py-15 sm:py-18`} data-reveal>
          <SectionTitle index="05" label="Coding corner" title="My Coding Journey 💻">Every contribution counts. Every problem teaches something. Still growing, one commit at a time. ♡</SectionTitle>
        <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-line bg-[#181525] shadow-[0_12px_40px_#0c0a1540]">
          <div className="flex items-center gap-2 border-b border-line bg-card px-5 py-3.5 font-mono text-sm text-copy"><i className="size-2.5 rounded-full bg-pink"/><i className="size-2.5 rounded-full bg-sun"/><i className="size-2.5 rounded-full bg-mint"/><span className="ml-2">kamala@dev: ~</span></div>
          <div className="grid gap-7 p-5 sm:grid-cols-[1.4fr_1fr] sm:p-7">
            <div className="min-w-0 sm:col-span-2"><h3 className="mb-3 font-mono text-sm font-medium text-mint">$ contribution-calendar</h3><CodingActivity/></div>
            <div><h3 className="mb-2 font-mono text-sm font-medium text-mint">$ repo-highlights</h3><ul>{projects.map((p,i)=><li key={p.title}><button type="button" className="flex min-h-11 items-center gap-2 text-left font-mono text-sm text-lavender hover:text-ink hover:underline" onClick={()=>setModal({kind:'repo',index:i})}><Icon name="external" size={15}/>{p.title}</button></li>)}</ul></div>
            <div className="border-t border-line pt-4 sm:col-span-2"><p className="font-mono text-sm text-mint">$ coding-activity</p><p className="mt-2 text-sm text-copy">Currently exploring: AI and system design.</p><div className="mt-4 flex flex-wrap gap-2">{social.slice(0,2).map(link=><a key={link.icon} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`Kamala on ${link.label} (opens in a new tab)`} className={secondary}><Icon name={link.icon} size={16}/>{link.label}<Icon name="external" size={15}/></a>)}</div></div>
          </div>
        </div>
      </section>

      <section id="contact" className={`${wrap} scroll-mt-22 pb-14 sm:pb-18`} data-reveal>
        <div className="relative isolate grid gap-7 overflow-hidden rounded-[26px] border border-[#bea5ff44] bg-[linear-gradient(118deg,#2d204c,#29203d_65%,#292744)] px-6 py-9 sm:px-11 sm:py-12 md:grid-cols-[1fr_220px] md:items-center">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(#e6d5ff33_1px,transparent_1px)] bg-size-[19px_19px] [mask-image:linear-gradient(90deg,transparent_48%,black)]" aria-hidden="true"/>
          <div>
            <p className="mb-3 font-mono text-xs font-semibold tracking-[.17em] text-lavender uppercase">06 / Say hello</p>
            <h2 className="text-[clamp(2rem,5vw,2.85rem)] leading-[1.1] font-black tracking-tight">Let&apos;s create something together! <span className="text-pink">♡</span></h2>
            <p className="mt-4 max-w-lg text-[15px] leading-7 text-copy">Have an interesting idea, an opportunity, or just want to talk about technology? I&apos;d love to hear from you!</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href={email.href} className={primary}><Icon name="mail"/> Email me</a>
              {social.map(link=><a key={link.icon} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`Kamala on ${link.label} (opens in a new tab)`} className={secondary}><Icon name={link.icon} size={16}/>{link.label}</a>)}
            </div>
          </div>
          <svg aria-hidden="true" viewBox="0 0 220 165" className="mx-auto hidden w-full max-w-55 text-pink motion-safe:animate-float md:block">
            <ellipse cx="111" cy="84" rx="93" ry="56" transform="rotate(-18 111 84)" fill="none" stroke="#b69cff" strokeOpacity=".55" strokeDasharray="4 7"/>
            <g transform="rotate(-10 110 83)"><rect x="48" y="47" width="126" height="79" rx="14" fill="#d0a9f1" stroke="#f4d1ff" strokeWidth="2"/><path d="m53 118 52-42a9 9 0 0 1 12 0l52 42" fill="#b488d8" stroke="#e0bdf8" strokeWidth="2"/><path d="m51 55 54 44a9 9 0 0 0 12 0l54-44" fill="#e3c2fb" stroke="#f8dcff" strokeWidth="2"/><path d="M111 98s-15-8-15-16c0-7 10-10 15-3 5-7 15-4 15 3 0 8-15 16-15 16Z" fill="#9b4b8e"/></g>
            <path d="M29 26q1 10 11 11-10 1-11 11-1-10-11-11 10-1 11-11Zm160 90q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9Z" fill="#ffe59a"/><circle cx="174" cy="23" r="3" fill="#f5b8d0"/><circle cx="34" cy="131" r="2.5" fill="#d4c5ff"/>
          </svg>
        </div>
      </section>
    </main>

    <footer className="border-t border-line bg-panel/65">
      <div className={`${wrap} flex flex-col items-center justify-between gap-2 py-5 sm:flex-row`}>
        <p className="text-center text-sm leading-6 text-copy sm:text-left">Designed with curiosity and built with <button type="button" onClick={()=>setHearted(!hearted)} aria-pressed={hearted} aria-label={hearted?'Remove a little love':'Send a little love'} className="inline-grid size-11 place-items-center rounded-lg align-middle text-pink hover:bg-raised"><span className="font-mono text-xl motion-safe:animate-twinkle">{hearted?'♥':'♡'}</span></button> by Kamala Samanta.</p>
        <div className="flex flex-wrap items-center justify-center gap-1"><SocialIcons/><a href="#home" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-lavender hover:bg-raised">Back to top <Icon name="up" size={15}/></a></div>
      </div>
    </footer>

    <dialog ref={dialog} onClose={()=>setModal(null)} aria-labelledby="detail-title" className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-xl overflow-auto rounded-2xl border border-line bg-card p-5 text-ink shadow-2xl backdrop:bg-night/80 sm:p-7">
      {modal && <>
        <div className="mb-3 flex items-center justify-between gap-3"><h2 id="detail-title" className="text-2xl font-black">{`${modalProject?.title} ${modal.kind==='demo'?'preview':'repository'}`}</h2><button type="button" aria-label="Close dialog" onClick={()=>setModal(null)} className="grid size-11 shrink-0 place-items-center rounded-lg text-lavender hover:bg-raised"><Icon name="close"/></button></div>
        {modal.kind==='demo' && <><p className="text-sm leading-6 text-copy">An interactive preview of the idea. This isn&apos;t the deployed project, and changes stay in this preview.</p><Demo key={modal.index} index={modal.index}/></>}
        {modal.kind==='repo' && <><p className="text-sm leading-6 text-copy">This project doesn&apos;t have a direct repository link on the portfolio yet.</p><a href={social[0].href} target="_blank" rel="noopener noreferrer" className={`${secondary} mt-4`}><Icon name="github"/> Visit Kamala&apos;s GitHub <Icon name="external" size={15}/></a></>}
      </>}
    </dialog>
  </>
}
