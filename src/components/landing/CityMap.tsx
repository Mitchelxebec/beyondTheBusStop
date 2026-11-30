/**
 * Hero illustration: a soft, light 3D city block with a danfo route drawn
 * across it. Pure SVG tilted with CSS perspective, so it's crisp at any size
 * and costs almost nothing to load.
 */

const BLOCKS: Array<[number, number, number, number, "b" | "g" | "w"]> = [
  // x, y, w, h, kind (b = building lot, g = park, w = water)
  [20, 20, 150, 110, "b"], [200, 20, 170, 110, "g"], [400, 20, 150, 110, "b"], [580, 20, 190, 110, "b"], [800, 20, 180, 110, "w"],
  [20, 160, 150, 150, "b"], [200, 160, 170, 150, "b"], [400, 160, 150, 150, "g"], [580, 160, 190, 150, "b"], [800, 160, 180, 150, "b"],
  [20, 340, 150, 140, "g"], [200, 340, 170, 140, "b"], [400, 340, 150, 140, "b"], [580, 340, 190, 140, "g"], [800, 340, 180, 140, "b"],
  [20, 510, 150, 130, "b"], [200, 510, 170, 130, "b"], [400, 510, 150, 130, "b"], [580, 510, 190, 130, "b"], [800, 510, 180, 130, "g"],
];

const TOWERS: Array<[number, number, number, number]> = [
  [45, 45, 46, 52], [110, 70, 40, 40], [425, 45, 60, 48], [610, 40, 54, 70], [690, 60, 50, 50],
  [40, 190, 52, 60], [230, 190, 60, 50], [300, 240, 46, 46], [610, 200, 64, 64], [830, 190, 56, 70],
  [230, 370, 54, 60], [430, 370, 70, 50], [840, 370, 60, 56], [50, 540, 56, 60], [230, 540, 50, 56], [430, 540, 64, 52], [620, 540, 60, 60],
];

const TREES: Array<[number, number]> = [
  [230, 60], [270, 90], [320, 50], [440, 210], [480, 260], [60, 380], [110, 420], [620, 380], [700, 420], [850, 560], [900, 590],
];

const CityMap = () => (
  <div
    className="relative h-[320px] w-full overflow-hidden [mask-image:radial-gradient(60%_75%_at_50%_35%,#000_55%,transparent_100%)] sm:h-[460px]"
    aria-hidden="true"
  >
    <div className="absolute left-1/2 top-0 w-[1000px] -translate-x-1/2 [perspective:1600px]">
      <svg
        viewBox="0 0 1000 660"
        className="w-[1000px] origin-top [transform:rotateX(55deg)_rotateZ(-16deg)_scale(0.9)] sm:[transform:rotateX(55deg)_rotateZ(-16deg)_scale(1.05)]"
      >
        <rect width="1000" height="660" fill="#EEF0F2" />

        {BLOCKS.map(([x, y, w, h, kind], i) => (
          <rect
            key={i}
            x={x}
            y={y}
            width={w}
            height={h}
            rx="10"
            fill={kind === "g" ? "#DDEFD9" : kind === "w" ? "#D6E8F5" : "#F7F8F9"}
          />
        ))}

        {/* Buildings: top face + side shadow for a 3D feel */}
        {TOWERS.map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x + 6} y={y + 8} width={w} height={h} rx="5" fill="#D9DDE2" />
            <rect x={x} y={y} width={w} height={h} rx="5" fill="#FFFFFF" stroke="#E3E6EA" />
          </g>
        ))}

        {TREES.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x + 3} cy={y + 4} r="11" fill="#C9D8C4" />
            <circle cx={x} cy={y} r="11" fill="#8CCB8A" />
          </g>
        ))}

        {/* Route: Ojota → Obalende → CMS */}
        <path
          d="M95 600 L95 495 L385 495 L385 325 L785 325 L785 145 L905 145"
          fill="none"
          stroke="#111827"
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M95 600 L95 495 L385 495 L385 325 L785 325 L785 145 L905 145"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeDasharray="10 12"
          className="route-dash"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Stops */}
        <circle cx="95" cy="600" r="16" fill="#FFFFFF" stroke="#111827" strokeWidth="6" />
        <circle cx="385" cy="325" r="12" fill="#FFFFFF" stroke="#111827" strokeWidth="5" />
        <circle cx="905" cy="145" r="18" fill="#0D8A74" stroke="#FFFFFF" strokeWidth="6" />

        {/* Danfo on the route */}
        <g transform="translate(560 307)">
          <rect x="0" y="6" width="74" height="30" rx="8" fill="#C7CCD3" />
          <rect x="-4" y="0" width="74" height="30" rx="8" fill="#F2F3F5" stroke="#111827" strokeWidth="2" />
          <rect x="6" y="6" width="16" height="10" rx="2" fill="#111827" opacity="0.8" />
          <rect x="26" y="6" width="16" height="10" rx="2" fill="#111827" opacity="0.8" />
          <rect x="46" y="6" width="16" height="10" rx="2" fill="#111827" opacity="0.8" />
        </g>
      </svg>
    </div>
  </div>
);

export default CityMap;
