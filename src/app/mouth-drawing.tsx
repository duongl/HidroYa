import { useEffect, useState } from "react";
import { animateSound, articulation, type Playback } from "./articulation";
import type { Sound } from "@/phonetics";

// The dashed guides follow the actual contact points, not the SVG bounds.
function Label({
  x,
  y,
  line,
  children,
}: {
  x: number;
  y: number;
  line: number;
  children: string;
}) {
  return (
    <g className="drawing-label">
      <path d={`M${x} ${y} L365 ${line} h9`} />
      <circle cx={x} cy={y} r="3.5" />
      <text x="382" y={line + 6}>
        {children}
      </text>
    </g>
  );
}

export function MouthDrawing({
  sound,
  playback,
}: {
  sound: Sound;
  playback: Playback | null;
}) {
  const [frame, setFrame] = useState(() => articulation(sound.pose, null));
  const [labels, setLabels] = useState(true);
  useEffect(
    () => animateSound(sound.pose, playback, setFrame),
    [sound.pose, playback],
  );
  const {
    pose: [gap, round, tip, blade, back, reach],
    nasal,
    bite,
    closure,
    lateral,
    phase,
  } = frame;
  const upperX = 62 - round * 21;
  const upperY = 133 - round * 2;
  const lowerX = upperX + 5 + gap * 8 + bite * 15;
  const lowerY = upperY + gap * 62 - bite * 4;
  const toothY = 143 + gap * 54;
  const toothX = 111 + gap * 9;
  const tipX = Math.max(toothX + 17, 128 + (1 - reach) * 98);
  const tipY = Math.max(89, 139 - tip * 100);
  const bladeY = 148 - blade * 102;
  const backY = 159 - back * 99 + nasal * 11;
  const velumX = 343 - nasal * 51,
    velumY = 81 + nasal * 28;

  // Smooth the transition at the blade without overshooting a raised tip.
  const slope =
    (bladeY - tipY) * (backY - bladeY) > 0 ? (backY - tipY) * 0.17 : 0;
  const tongue = `M${tipX} ${tipY}
    C${tipX + (201 - tipX) * 0.48} ${tipY - 5} ${201 - (201 - tipX) * 0.38} ${bladeY - slope} 201 ${bladeY}
    C228 ${bladeY + slope} 242 ${backY} 270 ${backY}
    C318 ${backY + 4} 315 201 316 276
    Q226 ${252 + gap * 20} ${tipX + 23} ${208 + gap * 40}
    C${tipX - 8} ${195 + gap * 46} ${tipX - 11} ${tipY + 2} ${tipX} ${tipY}Z`;

  // Gap between the palate and tongue defines the oral air passage.
  const outlet = (upperY + lowerY) / 2;
  const oral = `M331 283 C330 188 328 ${(backY + 78) / 2} 270 ${(backY + 69) / 2}
    C242 ${(backY + 68) / 2} 231 ${(bladeY + 64) / 2} 201 ${(bladeY + 64) / 2}
    C${tipX + 8} ${lateral ? 136 : (tipY + 89) / 2} 143 ${(tipY + 100) / 2} 113 ${(toothY + 137) / 2}
    C103 ${(toothY + 137) / 2} 94 ${outlet} 79 ${outlet} H16`;
  const nose =
    "M331 283 Q334 146 319 88 C305 30 232 29 170 42 S104 61 78 82 Q66 96 14 96";
  const throughNose = nasal > 0.5;
  const flow = throughNose
    ? "Hơi qua mũi"
    : closure > 0.86
      ? "Chặn hơi"
      : lateral
        ? "Hơi qua hai bên"
        : "Hơi qua miệng";
  return (
    <div className="mouth drawing">
      <div className="drawing-bar">
        <span>{flow}</span>
        <button aria-pressed={labels} onClick={() => setLabels((v) => !v)}>
          {labels ? "Ẩn chú thích" : "Hiện chú thích"}
        </button>
      </div>
      <svg
        className="profile-drawing"
        role="img"
        aria-label={`Mặt cắt phát âm ${sound.focus}. ${flow}. Môi bên trái, họng bên phải.`}
        viewBox={labels ? "0 0 530 322" : "0 0 370 322"}
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g className="profile-outline">
          {/* Nasal passage, face and pharyngeal wall */}
          <path
            d="M80 75C104 41 177 21 248 24Q304 26 345 56"
            stroke="#b6a8a6"
          />
          <path d="M82 13L48 65Q38 83 61 83H68" />
          <path d="M345 55Q352 143 346 230L346 296" />
          <path d="M116 101Q124 90 141 87C175 65 218 58 251 65" />
          <path
            d={`M251 65 Q280 67 ${velumX} ${velumY - 6}
          Q${velumX + 6} ${velumY + 5} ${velumX - 6} ${velumY + 3}
          Q${282 - nasal * 6} ${70 + nasal * 9} 251 65Z`}
            fill="#f6dddd"
          />
          {/* Lip edges and incisors */}
          <path d={`M88 82 Q82 96 ${upperX} 103`} />
          <path
            d={`M${upperX} 103 C${upperX - 20} 117 ${upperX - 8} ${upperY} 82 ${upperY}
          L105 126`}
            fill="#fff0ef"
          />
          <path
            d={`M${toothX} ${lowerY + 5} L${90 + bite * 15} ${lowerY}
          C${lowerX - 24} ${lowerY} ${lowerX - 12} ${lowerY + 34} ${lowerX + 24} ${lowerY + 34}`}
            fill="#fff0ef"
          />
          <path
            d={`M${lowerX + 24} ${lowerY + 34}Q${lowerX + 3} ${lowerY + 70} ${107 + gap * 18} ${254 + gap * 38}`}
          />
          <path d="M104 97L118 100L116 135Q112 139 106 136Z" fill="white" />
          <path d={`M${toothX} ${toothY}q7 -4 13 0 l2 32 h-17Z`} fill="white" />
          <path
            className="tongue-profile"
            d={tongue}
            fill="#f3b6c8"
            stroke="#b55d7a"
          />
          <path
            d="M310 306L320 296L325 301M351 306L342 296L337 301"
            strokeWidth="2.5"
          />
        </g>
        {closure < 0.86 && (
          <g stroke="#2582bb">
            <path
              className="air-path"
              d={throughNose ? nose : oral}
              strokeDasharray="1 14"
              strokeDashoffset={-phase * 132}
              strokeWidth="4.4"
              opacity=".92"
            />
            <path
              transform={`translate(14 ${throughNose ? 96 : outlet})`}
              strokeWidth="2.8"
              d="M9 -6L0 0L9 6"
            />
          </g>
        )}
        {labels && (
          <>
            <Label x={141} y={87} line={20}>
              Gờ lợi
            </Label>
            <Label x={208} y={64} line={58}>
              Ngạc cứng
            </Label>
            <Label x={velumX - 12} y={velumY - 3} line={96}>
              Ngạc mềm
            </Label>
            <Label x={111} y={116} line={134}>
              Răng trên
            </Label>
            <Label x={tipX + 5} y={tipY + 7} line={174}>
              Đầu lưỡi
            </Label>
            <Label x={246} y={(bladeY + backY) / 2 + 13} line={215}>
              Thân lưỡi
            </Label>
            <Label x={toothX + 7} y={toothY + 17} line={255}>
              Răng dưới
            </Label>
            <Label x={342} y={296} line={296}>
              Dây thanh
            </Label>
          </>
        )}
      </svg>
    </div>
  );
}
