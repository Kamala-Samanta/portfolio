export default function OrbitArt() {
  return (
    <svg viewBox="0 0 560 468" className="h-auto w-full overflow-visible" role="img" aria-label="Illustration of Kamala in a lavender hoodie, coding at a glowing laptop in a tiny galaxy">
      <defs>
        <radialGradient id="nebula"><stop stopColor="#7043b5" stopOpacity=".42"/><stop offset=".68" stopColor="#482b78" stopOpacity=".24"/><stop offset="1" stopColor="#362257" stopOpacity="0"/></radialGradient>
        <linearGradient id="hair" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#39294f"/><stop offset=".58" stopColor="#231a36"/><stop offset="1" stopColor="#171425"/></linearGradient>
        <linearGradient id="hoodie" x2=".83" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#b997fa"/><stop offset=".55" stopColor="#8d68d3"/><stop offset="1" stopColor="#5f419b"/></linearGradient>
        <linearGradient id="screen" x2=".83" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#65528c"/><stop offset=".54" stopColor="#41345f"/><stop offset="1" stopColor="#2d2448"/></linearGradient>
        <linearGradient id="skin" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#f8c7b7"/><stop offset="1" stopColor="#dfa39e"/></linearGradient>
        <linearGradient id="desk" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#51406e"/><stop offset="1" stopColor="#302443"/></linearGradient>
        <pattern id="artdots" width="19" height="19" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#c7a8ff" opacity=".21"/></pattern>
        <radialGradient id="dotmask"><stop offset=".5" stopColor="white"/><stop offset="1" stopColor="black"/></radialGradient>
        <mask id="fade-dots"><ellipse cx="280" cy="230" rx="270" ry="226" fill="url(#dotmask)"/></mask>
        <filter id="star-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5" result="glow"/><feMerge><feMergeNode in="glow"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <path id="smallstar" d="M0-10Q1.2-1.6 10 0Q1.2 1.6 0 10Q-1.2 1.6-10 0Q-1.2-1.6 0-10Z"/>
        <path id="pxheart" d="M0 4h4V0h8v4h4V0h8v4h4v12h-4v4h-4v4h-4v4h-4v-4H8v-4H4v-4H0Z"/>
      </defs>
      <ellipse cx="282" cy="230" rx="276" ry="222" fill="url(#nebula)"/>
      <path d="M0 0h560v468H0z" fill="url(#artdots)" mask="url(#fade-dots)"/>
      <g fill="none" stroke="#ab83ee">
        <circle cx="281" cy="220" r="161" opacity=".18"/>
        <circle cx="281" cy="220" r="180" opacity=".19" strokeDasharray="3 7"/>
        <ellipse cx="283" cy="250" rx="232" ry="99" transform="rotate(-18 283 250)" opacity=".31" strokeDasharray="5 7"/>
      </g>
      <g fill="#c3a4ff" opacity=".75">
        <circle cx="102" cy="207" r="2.5"/><circle cx="164" cy="81" r="2"/><circle cx="236" cy="61" r="2"/><circle cx="357" cy="88" r="2"/><circle cx="450" cy="105" r="2"/><circle cx="500" cy="252" r="2.5"/><circle cx="430" cy="290" r="2"/><circle cx="86" cy="306" r="2"/><circle cx="111" cy="384" r="2"/><circle cx="485" cy="385" r="2"/><circle cx="404" cy="423" r="2"/><circle cx="205" cy="408" r="2"/>
      </g>
      <g className="motion-safe:animate-twinkle">
        <use href="#smallstar" transform="translate(123 99) scale(1.2)" fill="#ffe59a" filter="url(#star-glow)"/>
        <use href="#smallstar" transform="translate(397 62) scale(.95)" fill="#f5b8d0"/>
        <use href="#smallstar" transform="translate(475 217) scale(1.13)" fill="#d4c5ff" filter="url(#star-glow)"/>
        <use href="#smallstar" transform="translate(146 261) scale(.72)" fill="#b69cff"/>
        <use href="#smallstar" transform="translate(465 358) scale(.75)" fill="#ffe59a"/>
        <use href="#smallstar" transform="translate(154 381) scale(.65)" fill="#f5b8d0"/>
        <use href="#smallstar" transform="translate(316 45) scale(.55)" fill="#a9d2ff"/>
      </g>
      <g className="motion-safe:animate-float">
        <g transform="translate(64 141) rotate(-10)">
          <rect width="86" height="53" rx="13" fill="#25203a" stroke="#9b83f5" strokeOpacity=".63"/>
          <path d="m32 19-9 7 9 7m21-14 9 7-9 7m-7-17-7 20" fill="none" stroke="#c8b2ff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        </g>
        <g transform="translate(435 128) rotate(12)">
          <rect width="59" height="53" rx="12" fill="#20283e" stroke="#8cc3f1" strokeOpacity=".51"/>
          <g transform="translate(29 26)" fill="none" stroke="#a9d2ff" strokeWidth="1.35"><ellipse rx="17" ry="6"/><ellipse rx="17" ry="6" transform="rotate(60)"/><ellipse rx="17" ry="6" transform="rotate(120)"/><circle r="2" fill="#a9d2ff"/></g>
        </g>
        <use href="#pxheart" transform="translate(405 214) scale(.74)" fill="#f5b8d0" filter="url(#star-glow)"/>
        <g transform="translate(94 274) rotate(-10)"><rect width="41" height="37" rx="9" fill="#262440" stroke="#a9e8cd" strokeOpacity=".45"/><path d="m11 12 7 6-7 6m11 0h8" fill="none" stroke="#a9e8cd" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></g>
      </g>
      <ellipse cx="284" cy="369" rx="177" ry="24" fill="#130e21" opacity=".58"/>
      {/* Hair silhouette and hoodie */}
      <path d="M188 282c-16-21-15-60-7-86-1-58 28-92 80-102 54-11 98 24 108 69 8 34 8 77 22 109 6 13-1 27-17 33-39 12-145 12-173-5-6-4-9-10-13-18Z" fill="url(#hair)" stroke="#563c71" strokeWidth="2"/>
      <path d="M202 248c-7-20-10-54 0-80 14-35 38-54 72-58m43 10c31 13 41 38 45 68" fill="none" stroke="#6a4b81" strokeWidth="2" strokeOpacity=".72" strokeLinecap="round"/>
      <path d="M188 346c-11-15-5-48 10-63 12-13 35-24 55-27h52c26 3 53 16 64 36 8 15 11 36 4 52Z" fill="url(#hoodie)" stroke="#c3a2fa" strokeOpacity=".6" strokeWidth="2"/>
      <path d="M238 264c9-13 21-17 40-17 15 0 30 4 43 17-3 15-16 26-31 31-7 2-14 3-22 0-15-5-26-16-30-31Z" fill="#654798" stroke="#a786db" strokeWidth="2"/>
      <path d="M259 237h39v24c-6 15-33 17-39 0Z" fill="#d29593" stroke="#ba7f89" strokeWidth="1.5"/>
      <path d="M214 299c-9 11-13 23-12 41m145-41c8 11 12 22 12 41m-97-57-4 24m41-24 5 24" fill="none" stroke="#5c428f" strokeWidth="2" strokeLinecap="round"/>
      <path d="M259 287l-4 21m47-21 5 21" stroke="#ead9ff" strokeWidth="2" strokeLinecap="round"/>
      {/* Face */}
      <path d="M220 196c-20-10-24 22-8 29l12 3m112-32c20-10 24 22 8 29l-12 3" fill="#e8aaaa" stroke="#b97e8b" strokeWidth="1.8"/>
      <path d="M219 173c4-34 27-53 60-53 37 0 59 20 60 53l-3 44c-3 29-33 46-57 46s-54-17-57-46Z" fill="url(#skin)" stroke="#c99195" strokeWidth="1.6"/>
      <path d="M207 202c-13-43 9-90 50-100 38-9 80 4 94 41 7 19 4 37-1 56-9-1-16-21-16-36-24 0-46-11-56-28-8 21-31 39-58 46-1 10-4 18-13 21Z" fill="url(#hair)" stroke="#553c70" strokeWidth="2"/>
      <path d="M220 171c24-10 44-28 51-44m14-4c11 17 26 24 46 28m-106-11c10-15 25-23 40-26" fill="none" stroke="#765389" strokeWidth="2" strokeLinecap="round" opacity=".72"/>
      <path d="m221 155 14-7m-12 13 15-7" stroke="#d1b9ff" strokeWidth="2.6" strokeLinecap="round"/>
      <circle cx="214" cy="225" r="3.2" fill="#ffe59a"/><circle cx="343" cy="225" r="3.2" fill="#ffe59a"/>
      <ellipse cx="238" cy="221" rx="9" ry="4.5" fill="#e987a2" opacity=".61"/><ellipse cx="321" cy="221" rx="9" ry="4.5" fill="#e987a2" opacity=".61"/>
      <path d="M238 184q8-4 15 0m51 0q8-4 15 0" fill="none" stroke="#4b3048" strokeWidth="2" strokeLinecap="round"/>
      <path d="M249 199v4m62-4v4" stroke="#34243e" strokeWidth="5" strokeLinecap="round"/>
      <path d="M267 197q11-6 24 0m-63-1-11-3m115 3 10-3" stroke="#463553" strokeWidth="2.4" fill="none" strokeLinecap="round"/>
      <rect x="228" y="190" width="40" height="25" rx="10" fill="#e7c8ff" fillOpacity=".14" stroke="#463553" strokeWidth="2.4"/>
      <rect x="290" y="190" width="40" height="25" rx="10" fill="#e7c8ff" fillOpacity=".14" stroke="#463553" strokeWidth="2.4"/>
      <path d="m235 200 7-6m56 7 8-7" stroke="#fff3ff" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round"/>
      <path d="M277 204l-2 12 5 1m-10 11q9 10 19 0" fill="none" stroke="#9b5269" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      {/* Desk, mug, laptop */}
      <rect x="123" y="346" width="321" height="16" rx="8" fill="url(#desk)" stroke="#8a69b3" strokeWidth="1.5"/>
      <path d="M132 349h299" stroke="#bfa0e7" strokeOpacity=".4" strokeLinecap="round"/>
      <path d="M397 322h9a7 7 0 0 1 0 14h-9" fill="none" stroke="#e6a5c6" strokeWidth="3"/>
      <path d="M375 318h27l-3 23q-1 5-6 5h-9q-5 0-6-5Z" fill="#c986b0" stroke="#f4bed8" strokeWidth="1.4"/>
      <ellipse cx="388.5" cy="318" rx="13.5" ry="3.6" fill="#efb7d3"/><ellipse cx="388.5" cy="318" rx="10" ry="2" fill="#694258"/>
      <path d="M386 309q-6-5 0-10t1-10m8 19q4-5 0-9" stroke="#e5c5ee" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".68"/>
      <path d="M195 282h164a8 8 0 0 1 8 10l-10 48H206l-19-48a8 8 0 0 1 8-10Z" fill="url(#screen)" stroke="#b497ed" strokeWidth="2"/>
      <path d="M198 288h154" stroke="#d7c3ff" strokeOpacity=".44" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M194 340h172a4 4 0 0 1 0 8H194a4 4 0 0 1 0-8Z" fill="#514171" stroke="#a688d7" strokeWidth="1.4"/>
      <use href="#pxheart" transform="translate(270 300) scale(.63)" fill="#f0b6ec" filter="url(#star-glow)"/>
      <path d="M267 343h26" stroke="#bc9fef" strokeWidth="1.5" strokeLinecap="round"/>
      <g fill="#aa8bda" opacity=".58"><circle cx="236" cy="391" r="1.7"/><circle cx="325" cy="397" r="1.7"/><circle cx="348" cy="379" r="1.4"/></g>
    </svg>
  )
}
