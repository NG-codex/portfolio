// Illustration : une boutique dont la façade est une fenêtre de navigateur.
const BANDES = [0, 1, 2, 3, 4, 5, 6, 7];

export default function Vitrine() {
  return (
    <svg className="vitrine" viewBox="0 0 600 520" role="img" aria-label="Une boutique dont la façade est une fenêtre de navigateur">
      <defs>
        <linearGradient id="verre" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c9ecf5" />
          <stop offset="1" stopColor="#86c9de" />
        </linearGradient>
      </defs>

      <circle cx="478" cy="112" r="84" fill="#fff0bd" />
      <path d="M0 470V250h70v-46h62v80h50v186zM430 470V236h54v-40h76v60h40v214z" fill="#f2ac22" />
      <path d="M-3000 468h6600v53h-6600z" fill="#17233f" />
      <path d="M96 468h452l34 26H130z" fill="#0d162b" />

      {/* Façade et barre du navigateur */}
      <rect x="92" y="78" width="416" height="392" rx="16" fill="#fffaf0" />
      <path d="M472 78h20a16 16 0 0 1 16 16v376h-36z" fill="#ecdcc0" />
      <path d="M92 134V94a16 16 0 0 1 16-16h384a16 16 0 0 1 16 16v40z" fill="#17233f" />
      <circle cx="120" cy="106" r="8" fill="#d93a2b" />
      <circle cx="144" cy="106" r="8" fill="#ffc83d" />
      <circle cx="168" cy="106" r="8" fill="#86c9de" />
      <rect x="194" y="92" width="286" height="28" rx="14" fill="#fffaf0" />
      <text x="214" y="112" fontSize="16" fontWeight="600" fill="#17233f">votre-boutique.fr</text>

      {/* Store */}
      <path d="M92 214h416v22H92z" fill="#17233f" opacity=".16" />
      {BANDES.map((i) => (
        <path
          key={i}
          d={`M${76 + i * 56} 134h56v72a28 28 0 0 1-56 0z`}
          fill={i % 2 ? '#fffaf0' : '#d93a2b'}
        />
      ))}
      <path d="M76 134h448v12H76z" fill="#17233f" opacity=".18" />

      {/* Vitrine */}
      <rect x="116" y="256" width="222" height="156" rx="6" fill="#17233f" />
      <rect x="126" y="266" width="202" height="136" fill="url(#verre)" />
      <path d="M150 266h44l-68 92v-60z" fill="#fff" opacity=".5" />
      <path d="M126 380h202v22H126z" fill="#b9791a" />
      <path d="M160 380c-14-20-10-42 10-44 20 2 24 24 10 44z" fill="#d93a2b" />
      <path d="M170 336c-2-16 6-26 18-28 0 14-6 24-18 28z" fill="#2c7a4b" />
      <path d="M214 344h46v30a6 6 0 0 1-6 6h-34a6 6 0 0 1-6-6z" fill="#fffaf0" />
      <path d="M244 344h16v30a6 6 0 0 1-6 6h-10z" fill="#ecdcc0" />
      <path d="M260 350h8a10 10 0 0 1 0 20h-8" fill="none" stroke="#fffaf0" strokeWidth="6" />
      <rect x="286" y="312" width="28" height="68" rx="4" fill="#17233f" />
      <path d="M286 334h28v26h-28z" fill="#ffc83d" />
      <rect x="108" y="412" width="238" height="14" rx="3" fill="#b9791a" />

      {/* Porte */}
      <path d="M368 256h96v212h-96z" fill="#d93a2b" />
      <path d="M452 256h12v212h-12z" fill="#ad2a1e" />
      <rect x="382" y="272" width="58" height="112" rx="4" fill="url(#verre)" />
      <path d="M390 300h42v24h-42z" fill="#fffaf0" />
      <text x="411" y="317" textAnchor="middle" fontSize="13" fontWeight="700" fill="#17233f">Ouvert</text>
      <circle cx="442" cy="404" r="6" fill="#ffc83d" />

      {/* Curseur */}
      <path d="M424 396l0 62 15-13 11 25 13-6-11-24 20-1z" fill="#fff" stroke="#17233f" strokeWidth="5" strokeLinejoin="round" />
    </svg>
  );
}
