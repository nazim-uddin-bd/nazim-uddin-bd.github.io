// One drawing per featured project. Each shows the idea of the system, not a real screen.
const T = '#0FA4AF', S = '#AFDDE5', D = '#003135', M = '#024950', R = '#964734';
const at = (i) => ({ '--i': i });

function Assets() {
  const book = [150, 128, 108, 90, 74, 60, 48, 38];
  const tax = [150, 112, 84, 63, 48, 36, 27, 21];
  return (
    <>
      {book.map((h, i) => <rect key={i} className="grow" style={at(i)} x={52 + i * 48} y={210 - h} width="30" height={h} rx="3" fill={T} />)}
      <polyline className="trace" pathLength="1" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
        points={tax.map((h, i) => `${67 + i * 48},${210 - h}`).join(' ')} />
      <path d="M40 211H440" stroke={S} strokeWidth="2" />
      <text x="300" y="58" fill={S}>Bars: book value</text>
      <text x="300" y="82" fill="#fff">Line: tax value</text>
    </>
  );
}

function Loans() {
  return (
    <>
      {Array.from({ length: 24 }, (_, i) => (
        <rect key={i} className="pop" style={at(i)} x={48 + (i % 8) * 49} y={52 + Math.floor(i / 8) * 42} width="41" height="34" rx="5"
          fill={i < 14 ? M : 'none'} stroke={M} strokeWidth="2" />
      ))}
      <g className="pop" style={at(16)}>
        <rect x="48" y="192" width="112" height="34" rx="17" fill="#fff" /><text x="104" y="214" textAnchor="middle" fill={D}>Prepared</text>
      </g>
      <path className="trace" pathLength="1" d="M170 209H262M252 200l11 9-11 9" fill="none" stroke={D} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <g className="pop" style={at(24)}>
        <rect x="276" y="192" width="112" height="34" rx="17" fill={R} /><text x="332" y="214" textAnchor="middle" fill="#fff">Approved</text>
      </g>
    </>
  );
}

function Statements() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <path className="flow" d={`M118 ${62 + i * 73}C210 ${62 + i * 73} 220 135 316 135`} fill="none" stroke={T} strokeWidth="3" strokeDasharray="8 10" />
          <g className="pop" style={at(i * 3)} transform={`translate(52 ${34 + i * 73})`}>
            <path d="M0 20 30 2 60 20Z" fill={S} /><path d="M8 25V44M23 25V44M38 25V44M52 25V44" stroke={S} strokeWidth="6" /><rect y="47" width="60" height="6" rx="2" fill={S} />
          </g>
        </g>
      ))}
      {[2, 1, 0].map((i) => (
        <rect key={i} className="pop" style={at(12 - i * 2)} x={326 + i * 11} y={76 - i * 10} width="92" height="120" rx="7" fill={i ? T : '#fff'} opacity={i ? 1 - i * 0.3 : 1} />
      ))}
      <path d="M342 100h60M342 116h60M342 132h38" stroke={S} strokeWidth="5" strokeLinecap="round" />
      <g className="pop" style={at(14)}>
        <path d="M362 170v-7a10 10 0 0 1 20 0v7" fill="none" stroke={R} strokeWidth="4" /><rect x="355" y="168" width="34" height="24" rx="4" fill={R} />
      </g>
    </>
  );
}

function Costing() {
  const batches = [[52, 90, 96], [150, 140, 118], [298, 70, 70], [376, 66, 122]];
  return (
    <>
      {batches.map(([x, w, h], i) => <rect key={x} className="grow" style={at(i * 2)} x={x} y={214 - h} width={w} height={h} rx="4" fill={i % 2 ? '#fff' : S} opacity={i % 2 ? 0.92 : 1} />)}
      <path className="trace" pathLength="1" d="M40 110H452" stroke={D} strokeWidth="4" strokeLinecap="round" />
      <text x="40" y="46" fill="#fff">Each batch has its own cost.</text>
      <text x="40" y="70" fill="#fff">The line is the weighted average.</text>
    </>
  );
}

function Dashboards() {
  const regions = [[112, 96], [84, 100], [138, 118], [98, 88], [122, 130]];
  return (
    <>
      {regions.map(([actual, budget], i) => (
        <g key={i}>
          <rect className="grow" style={at(i)} x={56 + i * 78} y={214 - actual} width="44" height={actual} rx="4" fill={M} />
          <path className="pop" style={at(i + 8)} d={`M${48 + i * 78} ${214 - budget}h60`} stroke={R} strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
      <path d="M40 215H440" stroke={D} strokeWidth="2" />
      <text x="48" y="44" fill={D}>Bars: actual</text>
      <text x="230" y="44" fill={R}>Lines: budget</text>
    </>
  );
}

function Tax() {
  const layers = [['Goods', 74, T], ['Duty', 44, S], ['VAT', 36, '#fff'], ['Other charges', 26, R]];
  let y = 224;
  return (
    <>
      {layers.map(([label, h, fill], i) => {
        y -= h;
        return (
          <g key={label} className="pop" style={at(i * 5)}>
            <rect x="70" y={y} width="150" height={h - 4} rx="4" fill={fill} />
            <text x="244" y={y + h / 2 + 3} fill="#fff">{label}</text>
          </g>
        );
      })}
      <path className="trace" pathLength="1" d="M400 44H412V220H400" fill="none" stroke={S} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

function Reply() {
  return (
    <>
      <g className="pop" style={at(0)}><path d="M68 48h178a12 12 0 0 1 12 12v34a12 12 0 0 1-12 12H80l-24 18V60a12 12 0 0 1 12-12Z" fill={S} /><path d="M80 68h140M80 86h86" stroke={M} strokeWidth="6" strokeLinecap="round" /></g>
      <g className="pop" style={at(12)}><path d="M412 134H236a12 12 0 0 0-12 12v48a12 12 0 0 0 12 12h164l24 18V146a12 12 0 0 0-12-12Z" fill="#fff" /><path d="M248 156h150M248 174h120M248 192h70" stroke={T} strokeWidth="6" strokeLinecap="round" /></g>
    </>
  );
}

// Used for new projects that have no drawing yet.
function Window() {
  return (
    <>
      <rect x="90" y="44" width="300" height="172" rx="10" fill="#fff" />
      <path d="M90 54a10 10 0 0 1 10-10h280a10 10 0 0 1 10 10v20H90Z" fill={M} />
      {[0, 1, 2, 3].map((i) => <rect key={i} className="pop" style={at(i * 3)} x="112" y={94 + i * 28} width={[210, 256, 170, 230][i]} height="14" rx="7" fill={i % 2 ? S : T} />)}
    </>
  );
}

const art = { window: [Window, M], dashboards: [Dashboards, S], tax: [Tax, D], reply: [Reply, M], assets: [Assets, D], loans: [Loans, S], statements: [Statements, M], costing: [Costing, R] };

// Background and whether text on it should be light, for the project page header.
export const artTheme = (kind) => {
  const background = (art[kind] ?? art.window)[1];
  return { background, dark: background !== S };
};

// `name` lets the drawing glide from a list to the project page.
export default function ProjectArt({ kind, name, image }) {
  const viewTransitionName = name && `art-${name}`;
  if (image) return <img className="project-art" src={image} alt="" style={{ viewTransitionName }} />;
  const [Drawing, background] = art[kind] ?? art.window;
  return (
    <svg className="project-art" viewBox="0 0 480 260" style={{ background, viewTransitionName }} aria-hidden="true">
      <Drawing />
    </svg>
  );
}
