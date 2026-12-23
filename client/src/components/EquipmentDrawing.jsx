// Side views of each machine, drawn as line art so they stay sharp at any size.
const wheel = (cx, cy, r) => (
  <g key={`${cx}-${cy}`}>
    <circle cx={cx} cy={cy} r={r} className="fill-dark" />
    <circle cx={cx} cy={cy} r={r * 0.52} className="fill-accent" />
    <circle cx={cx} cy={cy} r={r * 0.14} className="fill-dark" />
  </g>
);

const DRAWINGS = {
  tractor: (
    <>
      <path d="M96 38h54l6 44H92z" className="fill-glass" />
      <path d="M88 38h70" />
      <path d="M122 38v44" />
      <path d="M150 74h50q10 0 10 10v20h-70z" className="fill-accent" />
      <path d="M176 74V46M186 86h14M186 94h14" />
      <path d="M52 96q4-34 40-34 26 0 34 24l16 0v18H60z" className="fill-accent" />
      {wheel(84, 98, 32)}
      {wheel(186, 112, 18)}
    </>
  ),
  harvester: (
    <>
      <path d="M44 48h92v50H44z" className="fill-accent" />
      <path d="M56 48l8-16h52l8 16" />
      <path d="M136 42h36l8 34v22h-44z" className="fill-glass" />
      <path d="M44 60 22 44M60 64h56M60 74h56" />
      <path d="M172 98l22 14h18" />
      <circle cx="212" cy="104" r="18" className="fill-accent" />
      <path d="M212 86v36M194 104h36M199 91l26 26M225 91l-26 26" />
      {wheel(146, 106, 24)}
      {wheel(66, 113, 17)}
    </>
  ),
  rotavator: (
    <>
      <path d="M50 74h140l10 22H40z" className="fill-accent" />
      <path d="M100 74l20-38 20 38M120 36v38M108 58h24" />
      <path d="M40 96h160v8H40z" className="fill-dark" />
      {[56, 82, 108, 134, 160, 186].map((x) => <path key={x} d={`M${x} 104v12q0 10-12 12M${x} 108q2 14 12 18`} />)}
    </>
  ),
  drone: (
    <>
      <path d="M94 56h52l8 14-8 14H94l-8-14z" className="fill-accent" />
      <path d="M90 64 48 48M150 64l42-16M48 48v-8M192 48v-8M120 56V36" />
      <path d="M20 40h56M164 40h56M92 36h56" />
      <path d="M100 84h40v20q0 6-6 6h-28q-6 0-6-6z" className="fill-glass" />
      <path d="M92 84l-14 44M148 84l14 44M68 128h22M150 128h22" />
      <path d="M112 116l-6 12M120 116v12M128 116l6 12" className="dashed" />
    </>
  ),
  pump: (
    <>
      <path d="M84 46h62v18H84z" className="fill-glass" />
      <path d="M76 64h78v46H76z" className="fill-accent" />
      <path d="M88 76h30M88 86h30M88 96h30" />
      <circle cx="172" cy="88" r="22" className="fill-accent" />
      <circle cx="172" cy="88" r="8" className="fill-dark" />
      <path d="M172 66V44h34v12M194 88h22v40M100 46v-8h14" />
      <path d="M60 110h134M66 110v8M184 110v8" />
      {wheel(82, 118, 12)}
      <path d="M154 110v20M60 88H40q-10 0-10-10V62" />
    </>
  ),
  trolley: (
    <>
      <path d="M44 50h138l-8 44H52z" className="fill-accent" />
      <path d="M78 50l3 44M112 50v44M147 50l-3 44" />
      <path d="M44 94h140l34 14h10" />
      <path d="M58 50q14-18 30-8 14-16 32-4 18-10 26 2 16-2 22 10z" className="fill-glass" />
      {wheel(84, 111, 19)}
      {wheel(142, 111, 19)}
    </>
  ),
};

export default function EquipmentDrawing({ type }) {
  return (
    <svg className="drawing" viewBox="0 0 240 144" aria-hidden="true">
      {DRAWINGS[type]}
      <path d="M8 131h224" />
    </svg>
  );
}
