import { memo } from 'react';
import { formatNumber } from '../lib/format.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);

// Город сладостей, коробка, крышка и бант. data-tower и data-hero двигает heroEngine
function HeroScene({ towers }) {
  return (
    <svg className="scene" viewBox="0 0 1000 860" aria-hidden="true">
      <defs>
        <clipPath id="in"><path d="M-200-400H1200V562H858L845 796H155L142 562H-200Z" /></clipPath>
        <pattern id="waf" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="26" height="26" fill="#E2A24A" />
          <path d="M0 0H26M0 0V26" stroke="#B87430" strokeWidth="7" />
        </pattern>
      </defs>
      <ellipse cx="500" cy="806" rx="410" ry="22" fill="#97B285" />
      <path d="M172 528H828L860 562H140Z" fill="#7C3340" />

      <g clipPath="url(#in)">
        <g data-tower="wafer">
          <rect x="178" y="330" width="78" height="500" rx="8" fill="url(#waf)" />
          <path d="M170 336q47-60 94 0Z" fill="#EE8FA8" />
          <path d="M217 306v-34" stroke="#35191A" strokeWidth="5" />
          <path d="M217 272h32l-9 10 9 10h-32Z" fill="#BE1637" />
        </g>
        <g data-tower="bar">
          <rect x="268" y="140" width="118" height="700" rx="8" fill="#5B2E22" />
          {range(24).map((n) => {
            const row = Math.floor(n / 2);
            const col = n % 2;
            const lit = (row * 5 + col * 3) % 7 < 2;
            return <rect key={n} x={278 + col * 52} y={152 + row * 46} width="46" height="39" rx="6" fill={lit ? '#FFD98A' : '#7A4030'} />;
          })}
        </g>
        <g data-tower="macaron">
          <circle cx="452" cy="306" r="17" fill="#BE1637" />
          <path d="M452 290q4-22 20-26" fill="none" stroke="#4E8C6A" strokeWidth="5" strokeLinecap="round" />
          {['#EE8FA8', '#9CC579', '#F4C76A', '#B99AD6', '#EE8FA8', '#9CC579', '#F4C76A'].map((c, i) => (
            <g key={i} transform={`translate(0 ${i * 66})`}>
              <path d="M402 348q0-28 50-28t50 28Z" fill={c} />
              <rect x="406" y="346" width="92" height="13" fill="#FFF3DF" />
              <path d="M402 358h100q0 26-50 26t-50-26Z" fill={c} />
              <path d="M402 358h100q0 26-50 26t-50-26Z" fill="rgba(53,25,26,.14)" />
            </g>
          ))}
        </g>
        <g data-tower="lollipop">
          <rect x="521" y="200" width="16" height="610" fill="#FFF9EF" />
          <circle cx="529" cy="140" r="82" fill="#D92B4B" />
          <path d="M529 140c0-14 22-12 22 5 0 25-42 27-47-3-5-34 42-49 67-22 25 30 2 74-37 77-49 0-74-42-62-79 10-25 32-42 60-42" fill="none" stroke="#FFF3DF" strokeWidth="15" strokeLinecap="round" />
        </g>
        <g data-tower="cane">
          <path d="M590 830V372q0-44 34-44t34 44v14" fill="none" stroke="#FFF9EF" strokeWidth="27" strokeLinecap="round" />
          <path d="M590 830V372q0-44 34-44t34 44v14" fill="none" stroke="#4E8C6A" strokeWidth="27" strokeDasharray="17 19" />
          <circle cx="658" cy="412" r="19" fill="#FFD98A" />
        </g>
        <g data-tower="candy">
          <path d="M680 262 689 244 700 262 711 244 722 262 733 244 744 262 755 244 764 262V840H680Z" fill="#2F7FA8" />
          <path d="M680 290H764V304H680ZM680 318H764V324H680Z" fill="#FFF3DF" />
          <path d="M688 330h12v510h-12Z" fill="rgba(255,255,255,.35)" />
          {range(5).map((i) => <circle key={i} cx="722" cy={370 + i * 46} r="12" fill={i % 2 ? '#1F5C7C' : '#FFD98A'} />)}
        </g>
        <g data-tower="donut">
          {['#F07F9C', '#5B2E22', '#F4C76A', '#F07F9C', '#5B2E22', '#F4C76A'].map((c, i) => (
            <g key={i} transform={`translate(0 ${i * 62})`}>
              <rect x="772" y="410" width="78" height="40" rx="20" fill="#D9A05B" />
              <path d="M770 428v-8q0-24 24-24h34q24 0 24 24v8q-6 10-13 0t-14 0-14 0-14 0-14 0-13 0Z" fill={c} />
              <path d="M786 408l9 5M812 404l9 3M832 414l7-6" stroke="#FFF" strokeWidth="4" strokeLinecap="round" />
            </g>
          ))}
        </g>
        {towers.filter((t) => t.price !== null).map((t) => <PriceTag key={t.name} {...t} />)}
      </g>

      <path d="M140 562H860L846 800H154Z" fill="#F2A9BA" />
      <path d="M140 562H860L858.6 586H141.4Z" fill="#E58CA2" />
      <path d="M154 800 140 562h52l8 238Z" fill="rgba(255,255,255,.22)" />
      <text className="boxname" x="500" y="712" textAnchor="middle">GIFTOPOLIS</text>

      <g data-hero="lid" opacity="0">
        <path d="M126 512H874V590H126Z" fill="#F2A9BA" />
        <path d="M126 512H874L846 484H154Z" fill="#F7C0CC" />
        <path d="M126 578H874V590H126Z" fill="#E58CA2" />
      </g>
      <g data-hero="ribbon">
        <path d="M462 484H538L545 512V800H455V512Z" fill="#BE1637" />
        <path d="M455 512h14v288h-14Z" fill="rgba(255,255,255,.18)" />
      </g>
      <g data-hero="bow">
        <path d="M500 480C440 380 330 372 318 424 310 470 410 500 500 484ZM500 480C560 380 670 372 682 424 690 470 590 500 500 484Z" fill="#BE1637" />
        <path d="M486 476C446 416 372 400 356 430c-8 28 62 46 130 46ZM514 476C554 416 628 400 644 430c8 28-62 46-130 46Z" fill="#8F1230" />
        <path d="M486 486 420 560 452 556 458 586 510 494ZM514 486 580 560 548 556 542 586 490 494Z" fill="#A3132F" />
        <rect x="470" y="448" width="60" height="50" rx="17" fill="#D3203F" />
      </g>
    </svg>
  );
}

function PriceTag({ name, x, top, price }) {
  const text = formatNumber(price);
  const width = text.length * 15 + 30;
  return (
    <g className="tag" data-tower={name}>
      <path d={`M${x} ${top - 4} ${x - 9} ${top - 18}H${x + 9}Z`} fill="#FFFDF6" />
      <rect x={x - width / 2} y={top - 58} width={width} height="42" rx="10" fill="#FFFDF6" />
      <text x={x} y={top - 29} textAnchor="middle">{text}</text>
    </g>
  );
}

export default memo(HeroScene);
