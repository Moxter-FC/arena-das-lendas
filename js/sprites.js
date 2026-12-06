/* Arena das Lendas: arte das lendas em SVG (todas olham para a esquerda). */
(function (root) {
  const SH = (rx = 30) => `<ellipse class="n" cx="60" cy="108" rx="${rx}" ry="6" fill="rgba(0,0,0,.28)"/>`;
  const EYE = (x, y, r = 3.4, c = '#fff', p = '#20172a') => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="${c}"/><circle class="n" cx="${x - r * .3}" cy="${y + r * .15}" r="${r * .55}" fill="${p}"/><circle class="n" cx="${x - r * .55}" cy="${y - r * .35}" r="${r * .22}" fill="#fff"/>`;
  const STAR = (x, y, s = 4, c = '#ffe27a') => `<path class="n" d="M${x} ${y - s}L${x + s * .3} ${y - s * .3}L${x + s} ${y}L${x + s * .3} ${y + s * .3}L${x} ${y + s}L${x - s * .3} ${y + s * .3}L${x - s} ${y}L${x - s * .3} ${y - s * .3}Z" fill="${c}"/>`;
  const SKIN = '#9a6440', SKIN2 = '#7d4e30';

  const ART = {
    saci: () => `${SH(26)}
      <path class="n" d="M26 102 Q60 90 94 102 Q60 114 26 102Z" fill="#8fe0db" opacity=".55"/>
      <path class="n" d="M32 94 Q60 82 90 94" fill="none" stroke="#5ec8c2" stroke-width="3" opacity=".8"/>
      <path class="n" d="M38 86 Q60 76 84 86" fill="none" stroke="#5ec8c2" stroke-width="2.5" opacity=".6"/>
      <g class="o">
      <rect x="55" y="80" width="9" height="22" rx="4" fill="${SKIN}"/>
      <ellipse cx="53" cy="103" rx="8.5" ry="4" fill="${SKIN}"/>
      <path d="M46 66 L74 66 L73 84 L47 84Z" fill="#d6332a"/>
      <path d="M48 50 Q60 44 72 50 L74 68 L46 68Z" fill="${SKIN}"/>
      <path d="M49 52 Q35 57 32 45 L37 43 Q39 51 49 47Z" fill="${SKIN}"/>
      <path d="M71 52 Q83 59 77 70 L72 67 Q76 61 69 57Z" fill="${SKIN}"/>
      <circle cx="70" cy="37" r="3.6" fill="${SKIN}"/>
      <circle cx="58" cy="36" r="15" fill="${SKIN}"/>
      ${EYE(51, 34)}${EYE(61, 34)}
      <path d="M47 42 Q52 47 58 42" fill="none"/>
      <path d="M44 30 Q46 16 60 18 Q76 14 90 5 Q83 18 75 30 Z" fill="#d6332a"/>
      <path d="M46 49 L38 47 L37 43 L32 43 L32 49 L39 51 L47 52" fill="#6b3f1f"/>
      </g>
      <path class="n" d="M71 28 Q79 18 87 9 Q81 20 75 30Z" fill="#a8231c"/>
      <circle class="n" cx="31" cy="36" r="3" fill="#e9e4dc" opacity=".8"/><circle class="n" cx="27" cy="28" r="4" fill="#e9e4dc" opacity=".6"/><circle class="n" cx="31" cy="19" r="3" fill="#e9e4dc" opacity=".45"/>
      ${STAR(92, 52, 4)}${STAR(24, 64, 3)}`,

    curupira: () => `${SH(28)}
      <g class="o">
      <path d="M78 22 L82 104" fill="none" style="stroke-width:5"/><path class="n" d="M78 22 L82 104" stroke="#8a5a2b" stroke-width="2.6" fill="none"/>
      <path d="M50 88 L50 102 L64 102 Q66 97 59 97 L57 88Z" fill="#c98a55"/>
      <path d="M62 88 L63 102 L77 102 Q79 97 71 97 L69 88Z" fill="#c98a55"/>
      <path d="M46 52 Q60 46 74 52 L72 76 L48 76Z" fill="#c98a55"/>
      <path d="M44 72 L76 72 L74 92 L69 84 L64 93 L59 84 L54 93 L50 84 L45 91Z" fill="#3f9b3a"/>
      <path d="M47 55 Q34 62 36 74 L41 74 Q41 65 49 61Z" fill="#c98a55"/>
      <path d="M73 55 Q80 50 78 40 L83 40 Q86 54 75 62Z" fill="#c98a55"/>
      <path d="M40 34 Q32 12 47 16 Q46 1 60 7 Q69 -2 74 12 Q88 9 82 26 Q88 34 76 37 L42 37Z" fill="#e8521e"/>
      <circle cx="58" cy="38" r="14" fill="#c98a55"/>
      ${EYE(51, 37)}${EYE(61, 37)}
      <path d="M48 45 Q54 49 60 45" fill="none"/>
      </g>
      <path class="n" d="M47 33 Q44 20 53 21 Q54 12 61 15 Q67 9 70 19 Q78 19 74 30Z" fill="#ffc23a"/>
      <path class="n" d="M47 76 L73 76" stroke="#2b6e28" stroke-width="2"/>
      <path class="n" d="M88 98 Q92 92 98 94 Q94 100 88 98Z M22 100 Q26 94 32 97 Q27 102 22 100Z" fill="#3f9b3a"/>`,

    boitata: () => `${SH(34)}
      <path class="n" d="M100 100 Q74 114 58 98 Q42 82 66 72 Q92 62 74 46 Q62 36 46 42" fill="none" stroke="#20172a" stroke-width="22" stroke-linecap="round"/>
      <path class="n" d="M100 100 Q74 114 58 98 Q42 82 66 72 Q92 62 74 46 Q62 36 46 42" fill="none" stroke="#ff7a1a" stroke-width="16" stroke-linecap="round"/>
      <path class="n" d="M100 100 Q74 114 58 98 Q42 82 66 72 Q92 62 74 46 Q62 36 46 42" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round" stroke-dasharray="6 7"/>
      <path class="n" d="M104 96 Q114 86 108 76 Q106 86 100 88 Q104 80 98 72 Q98 84 94 92Z" fill="#6ec3ff" opacity=".9"/>
      <path class="n" d="M80 62 Q84 52 80 46 Q88 52 88 60Z M62 104 Q60 94 66 90 Q68 98 72 102Z M50 78 Q44 72 46 64 Q52 70 54 74Z" fill="#ffb21a"/>
      <g class="o">
      <path d="M30 40 Q34 26 48 28 Q62 30 60 44 Q56 54 42 52 Q28 50 30 40Z" fill="#ff7a1a"/>
      <path d="M40 28 Q38 14 46 10 Q46 20 52 22 Q52 12 60 10 Q56 20 58 30Z" fill="#ffd23f"/>
      <circle cx="39" cy="39" r="7.5" fill="#fff6b0"/><circle cx="52" cy="38" r="7.5" fill="#fff6b0"/>
      </g>
      <ellipse class="n" cx="38" cy="39" rx="2" ry="5" fill="#20172a"/><ellipse class="n" cx="51" cy="38" rx="2" ry="5" fill="#20172a"/>
      <path class="n" d="M31 47 L24 49 M24 49 L20 46 M24 49 L20 52" stroke="#d63c2a" stroke-width="2" fill="none"/>`,

    iara: () => `${SH(32)}
      <path class="n" d="M24 104 Q60 94 98 104" fill="none" stroke="#6fb6ff" stroke-width="3"/>
      <g class="o">
      <path d="M30 104 Q34 88 52 86 L80 88 Q96 90 98 104Z" fill="#8c8a94"/>
      <path d="M74 20 Q96 24 92 56 Q90 74 98 84 Q80 82 76 60Z" fill="#2b1d3a"/>
      <path d="M48 64 L72 64 Q76 84 90 90 L98 80 L104 98 L88 100 Q62 100 52 88 Q46 78 48 64Z" fill="#2e9d7d"/>
      <path d="M48 46 Q60 40 72 46 L72 66 L48 66Z" fill="#c98a55"/>
      <path d="M48 48 Q54 54 59 48 Q64 54 71 48 L71 54 Q64 58 59 54 Q54 58 48 54Z" fill="#f08bb4"/>
      <path d="M49 49 Q38 52 34 42 L38 40 Q42 47 50 45Z" fill="#c98a55"/>
      <circle cx="58" cy="32" r="14" fill="#c98a55"/>
      <path d="M44 30 Q46 14 62 16 Q76 18 76 34 Q70 24 58 22 Q50 24 44 30Z" fill="#2b1d3a"/>
      ${EYE(51, 32, 3)}${EYE(60, 32, 3)}
      <ellipse cx="53" cy="40" rx="2.5" ry="3" fill="#8c2e3e"/>
      </g>
      <path class="n" d="M60 74 Q64 78 68 74 M66 84 Q70 88 74 84 M56 82 Q60 86 64 82" stroke="#1f7a5f" stroke-width="1.6" fill="none"/>
      <path class="n" d="M28 26 L28 14 L34 12 L34 24" stroke="#d9539c" stroke-width="2" fill="none"/><circle class="n" cx="26" cy="27" r="3" fill="#d9539c"/><circle class="n" cx="32" cy="25" r="3" fill="#d9539c"/>
      ${STAR(20, 50, 3)}`,

    mula: () => `${SH(36)}
      <g class="o">
      <path d="M88 60 Q102 64 100 86 Q96 74 88 70Z" fill="#3a2414"/>
      <rect x="40" y="70" width="8" height="30" rx="3" fill="#7a4b2a"/><rect x="52" y="72" width="8" height="28" rx="3" fill="#6a3f22"/>
      <rect x="72" y="72" width="8" height="28" rx="3" fill="#6a3f22"/><rect x="83" y="70" width="8" height="30" rx="3" fill="#7a4b2a"/>
      <rect x="39" y="98" width="10" height="6" rx="2" fill="#b9bcc4"/><rect x="51" y="98" width="10" height="6" rx="2" fill="#b9bcc4"/>
      <rect x="71" y="98" width="10" height="6" rx="2" fill="#b9bcc4"/><rect x="82" y="98" width="10" height="6" rx="2" fill="#b9bcc4"/>
      <ellipse cx="65" cy="64" rx="30" ry="15" fill="#7a4b2a"/>
      <path d="M54 52 L80 52 L82 70 L56 70Z" fill="#c0392b"/>
      <path d="M38 62 Q30 46 34 34 L46 32 Q46 46 54 56Z" fill="#7a4b2a"/>
      <ellipse cx="40" cy="33" rx="7" ry="3.5" fill="#5a3218"/>
      </g>
      <path class="n" d="M58 54 L78 54 M58 66 L80 66" stroke="#ffd23f" stroke-width="2"/>
      <path class="n" d="M32 34 Q24 20 32 10 Q32 20 38 22 Q36 8 46 2 Q44 16 50 20 Q54 12 54 6 Q60 18 50 34Z" fill="#ff7a1a"/>
      <path class="n" d="M36 32 Q32 22 37 16 Q38 24 42 25 Q42 16 47 12 Q46 22 50 30Z" fill="#ffd23f"/>
      <path class="n" d="M58 58 Q66 54 74 58" stroke="#5a3218" stroke-width="1.5" fill="none"/>`,

    boto: () => `${SH(28)}
      <path class="n" d="M24 102 Q36 96 48 102 Q60 108 72 102 Q84 96 96 102 L96 110 L24 110Z" fill="#4a9be8" opacity=".75"/>
      <g class="o">
      <path d="M70 104 Q86 84 78 58 Q72 42 58 40 Q48 40 44 46 L26 50 Q22 54 28 56 L44 56 Q50 70 52 86 Q54 100 70 104Z" fill="#f2a5c0"/>
      <path d="M70 104 L84 108 L78 98Z" fill="#e88aac"/>
      <path d="M60 70 Q74 72 76 86 Q66 80 58 80Z" fill="#e88aac"/>
      <path d="M44 34 Q46 26 58 26 Q70 26 72 34Z" fill="#f7f4ec"/>
      <path d="M36 36 Q58 30 82 38 Q60 40 36 36Z" fill="#f7f4ec"/>
      </g>
      <path class="n" d="M45 33 Q58 30 71 33 L71 30 Q58 27 45 30Z" fill="#20172a"/>
      ${EYE(53, 46, 3)}
      <path class="n" d="M50 42 L48 40 M53 41 L52 38 M56 42 L57 39" stroke="#20172a" stroke-width="1.2"/>
      <path class="n" d="M30 55 Q38 58 44 56" stroke="#c46f8f" stroke-width="1.5" fill="none"/>
      <circle class="n" cx="56" cy="52" r="3" fill="#ff8fb4" opacity=".7"/>
      <path class="n" d="M86 30 Q90 24 94 30 Q90 36 86 30Z M92 44 Q95 40 98 44 Q95 48 92 44Z" fill="#ffd9ea"/>`,

    cuca: () => `${SH(32)}
      <g class="o">
      <path d="M40 104 L58 50 L82 50 L96 104Z" fill="#5b3a8c"/>
      <path d="M76 30 Q60 24 34 32 Q28 38 34 42 Q56 46 76 44Z" fill="#4f8a3a"/>
      <path d="M72 30 Q84 30 86 42 Q82 52 72 50 Q66 46 72 30Z" fill="#4f8a3a"/>
      <path d="M58 22 Q66 -4 96 4 Q80 10 84 28Z" fill="#3b2563"/>
      <path d="M50 28 Q70 20 96 28 Q72 32 50 28Z" fill="#3b2563"/>
      <ellipse cx="62" cy="88" rx="30" ry="18" fill="#2a2430"/>
      <ellipse cx="62" cy="76" rx="27" ry="7" fill="#58d36b"/>
      <path d="M50 60 Q42 66 46 74 L52 74 Q50 68 56 64Z" fill="#4f8a3a"/>
      <path d="M44 74 L66 52" fill="none" style="stroke-width:4.5"/>
      </g>
      <path class="n" d="M44 74 L66 52" stroke="#a87038" stroke-width="2.2"/>
      <path class="n" d="M36 42 L39 46 L42 42 L45 46 L48 42 L51 46 L54 42" fill="none" stroke="#fff" stroke-width="1.8"/>
      <circle class="n" cx="64" cy="30" r="5" fill="#ffd23f"/><ellipse class="n" cx="63" cy="30" rx="1.5" ry="4" fill="#20172a"/>
      <circle class="n" cx="52" cy="72" r="4" fill="#9af0a5"/><circle class="n" cx="70" cy="68" r="5" fill="#9af0a5"/><circle class="n" cx="78" cy="60" r="3" fill="#9af0a5"/>
      ${STAR(80, 12, 3)}${STAR(22, 70, 3, '#c7a6ff')}`,

    lobisomem: () => `<circle class="n" cx="84" cy="26" r="18" fill="#f4ecc2" opacity=".9"/>${SH(30)}
      <g class="o">
      <path d="M48 100 L52 82 L60 84 L58 102 L50 104Z M70 84 L78 82 L82 100 L76 104 L70 102Z" fill="#5d4c42"/>
      <path d="M44 50 L40 46 L46 44 L44 38 L52 40 Q60 34 70 40 L78 38 L76 44 L82 46 L78 52 Q86 66 80 84 L48 86 Q40 70 44 50Z" fill="#7a6658"/>
      <path d="M52 56 Q62 52 72 56 L70 80 L54 80Z" fill="#b8a493"/>
      <path d="M46 54 Q30 52 26 40 L32 36 Q36 46 48 48Z" fill="#7a6658"/>
      <path d="M78 56 Q92 50 94 38 L88 36 Q86 46 76 48Z" fill="#7a6658"/>
      <path d="M46 26 L44 10 L54 20 Q60 18 66 20 L74 10 L72 28 Q74 40 62 42 L46 40 L32 38 Q30 32 46 26Z" fill="#7a6658"/>
      </g>
      <path class="n" d="M26 40 L22 36 M28 37 L25 32 M31 36 L30 31 M94 38 L98 34 M92 36 L94 31 M89 36 L89 31" stroke="#f7f4ec" stroke-width="2"/>
      <path class="n" d="M47 22 L48 15 L52 20Z M71 22 L70 15 L67 20Z" fill="#e9a0a0"/>
      <ellipse class="n" cx="52" cy="30" rx="3.5" ry="2.6" fill="#ffd23f"/><circle class="n" cx="51" cy="30" r="1.3" fill="#20172a"/>
      <circle class="n" cx="32" cy="35" r="2.2" fill="#20172a"/>
      <path class="n" d="M34 39 L36 43 L38 39 M40 40 L42 44 L44 40" fill="#fff"/>`,

    mapinguari: () => `${SH(36)}
      <g class="o">
      <path d="M44 96 L42 106 L56 106 L56 96Z M66 96 L66 106 L80 106 L78 96Z" fill="#5a2e1a"/>
      <path d="M60 18 Q92 18 94 56 Q96 92 62 100 Q26 100 26 62 Q24 20 60 18Z" fill="#8a4b2f"/>
      <path d="M30 50 Q12 60 16 82 L24 80 Q22 66 32 60Z" fill="#8a4b2f"/>
      <path d="M90 50 Q106 60 102 82 L94 80 Q96 66 88 60Z" fill="#8a4b2f"/>
      <ellipse cx="60" cy="72" rx="18" ry="11" fill="#3a1410"/>
      <circle cx="58" cy="38" r="10" fill="#fff6d6"/>
      </g>
      <circle class="n" cx="56" cy="39" r="5" fill="#c0392b"/><circle class="n" cx="55" cy="39" r="2.4" fill="#20172a"/><circle class="n" cx="53" cy="36" r="1.5" fill="#fff"/>
      <path class="n" d="M44 68 L48 74 L52 67 L56 74 L60 67 L64 74 L68 67 L72 74 L76 68 Z" fill="#fff6d6"/>
      <path class="n" d="M46 78 L50 72 L54 79 L58 72 L62 79 L66 72 L70 79 L74 73Z" fill="#fff6d6"/>
      <path class="n" d="M16 82 L13 88 M20 83 L19 89 M24 82 L25 88 M102 82 L105 88 M98 83 L99 89 M94 82 L93 88" stroke="#f7f4ec" stroke-width="2.4"/>
      <path class="n" d="M38 26 L42 30 M50 20 L52 25 M70 20 L68 25 M82 28 L78 31 M30 44 L35 46 M88 44 L84 46" stroke="#5a2e1a" stroke-width="2"/>`,

    caipora: () => `${SH(34)}
      <g class="o">
      <path d="M40 92 L40 104 L48 104 L48 92Z M76 92 L78 104 L86 104 L84 92Z" fill="#3a3430"/>
      <ellipse cx="64" cy="84" rx="30" ry="13" fill="#4a4440"/>
      <path d="M38 80 Q26 80 22 88 L34 92 Q38 90 42 90Z" fill="#4a4440"/>
      <path d="M48 74 L52 66 L56 73 L60 65 L64 72 L68 64 L72 72 L76 66 L80 74" fill="#2c2724"/>
      <path d="M54 50 Q64 46 72 50 L72 72 L54 72Z" fill="#5fae5a"/>
      <path d="M56 52 Q44 58 40 50 L44 46 Q48 52 56 48Z" fill="#5fae5a"/>
      <circle cx="62" cy="38" r="12" fill="#5fae5a"/>
      </g>
      <path class="n" d="M26 89 L22 84 L28 86Z" fill="#f7f4ec"/><circle class="n" cx="30" cy="84" r="1.8" fill="#20172a"/>
      <path class="n" d="M48 28 Q46 18 54 20 Q54 12 62 16 Q68 10 72 18 Q80 16 78 26 Q84 30 76 32 L50 32Z" fill="#3f9b3a"/>
      <path class="n" d="M52 26 L50 18 M62 24 L62 15 M72 26 L76 18" stroke="#2b6e28" stroke-width="1.6"/>
      ${EYE(56, 38, 2.8)}${EYE(64, 38, 2.8)}
      <path class="n" d="M52 44 Q56 46 60 44" stroke="#20172a" stroke-width="1.5" fill="none"/>
      <path class="n" d="M38 48 L32 42 M36 50 L28 48" stroke="#4fb3b8" stroke-width="1.8"/>`,

    cobra: () => `${SH(38)}
      <path class="n" d="M18 104 Q30 92 40 104 Q52 92 62 104 Q76 92 86 104 Q96 92 104 104" fill="none" stroke="#6fb6ff" stroke-width="3"/>
      <g class="o">
      <ellipse cx="62" cy="96" rx="40" ry="11" fill="#1f5a5a"/>
      <ellipse cx="64" cy="82" rx="32" ry="10" fill="#246868"/>
      <ellipse cx="66" cy="69" rx="24" ry="9" fill="#1f5a5a"/>
      <path d="M78 66 Q86 40 66 30 Q52 24 40 30 Q30 36 34 44 Q44 50 56 44 Q68 44 66 66Z" fill="#246868"/>
      <path d="M44 28 Q30 24 22 34 Q20 42 30 44 Q40 44 48 40Z" fill="#246868"/>
      </g>
      <path class="n" d="M70 64 Q76 46 66 38" stroke="#9ad6b0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>
      <path class="n" d="M30 88 Q62 94 96 88 M38 76 Q64 82 90 76" stroke="#9ad6b0" stroke-width="3" fill="none" opacity=".6"/>
      <ellipse class="n" cx="32" cy="32" rx="4" ry="3" fill="#ffd23f"/><ellipse class="n" cx="31" cy="32" rx="1.2" ry="2.6" fill="#20172a"/>
      <path class="n" d="M22 40 L14 42 L10 39 M14 42 L10 45" stroke="#d63c2a" stroke-width="2" fill="none"/>`,

    pisadeira: () => `<g class="o"><path d="M14 104 L106 104 L106 112 L14 112Z" fill="#b5532f"/></g>
      <path class="n" d="M14 104 Q24 98 34 104 Q44 98 54 104 Q64 98 74 104 Q84 98 94 104 Q100 100 106 104" fill="none" stroke="#7a3016" stroke-width="2"/>
      <g class="o">
      <path d="M78 22 Q96 30 92 60 Q90 80 98 92 Q84 88 80 66Z" fill="#1c1426"/>
      <path d="M46 62 Q60 50 76 58 L84 98 L44 98Z" fill="#3b2d4f"/>
      <path d="M48 66 Q34 74 30 92 L36 94 Q40 80 52 74Z" fill="#c9b6d9"/>
      <path d="M78 66 Q94 76 96 94 L90 96 Q86 82 74 76Z" fill="#c9b6d9"/>
      <ellipse cx="62" cy="40" rx="15" ry="17" fill="#c9b6d9"/>
      <path d="M46 36 Q46 18 64 20 Q80 22 78 40 Q72 28 62 28 Q52 30 46 36Z" fill="#1c1426"/>
      <ellipse cx="55" cy="40" rx="4.5" ry="5.5" fill="#fff8d0"/><ellipse cx="66" cy="40" rx="4.5" ry="5.5" fill="#fff8d0"/>
      </g>
      <circle class="n" cx="54" cy="41" r="2" fill="#20172a"/><circle class="n" cx="65" cy="41" r="2" fill="#20172a"/>
      <path class="n" d="M52 50 Q60 56 68 50 L66 52 L64 50 L62 53 L60 50 L58 53 L56 50 L54 52Z" fill="#20172a"/>
      <path class="n" d="M30 92 L24 100 M32 93 L28 102 M35 94 L34 103 M96 94 L102 100 M93 95 L98 103 M90 96 L92 104" stroke="#e9e4f2" stroke-width="1.8"/>
      ${STAR(26, 30, 3, '#c7a6ff')}${STAR(98, 18, 2.5, '#c7a6ff')}`
  };

  // Pixel art (sprites/web). true = o desenho olha para a direita.
  const PIX = { saci: false, curupira: false, boitata: false, iara: true, mula: true, boto: false, cuca: false, lobisomem: false, mapinguari: false, caipora: true, cobra: false, pisadeira: true, purificador: false };
  function sprite(id, cls = '') {
    if (PIX[id] !== undefined) return `<img class="spr spr-img ${PIX[id] ? 'fr' : ''} ${cls}" src="sprites/web/${id}.webp?v=3" alt="" draggable="false">`;
    const f = ART[id];
    return `<svg class="spr ${cls}" viewBox="0 0 120 120" aria-hidden="true">${f ? f() : ''}</svg>`;
  }
  root.SPR = { sprite, ids: Object.keys(ART), pix: PIX };
})(window);
