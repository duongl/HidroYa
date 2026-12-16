import type { CSSProperties } from "react";
import type { Lang } from "@/data";
import "./seasons.css";

const colours = {
  ja: ["#ff8aaf", "#ffacc9", "#ef608d"],
  zh: ["#6f9939", "#95b74b", "#3d853f"],
  en: ["#ef9a1c", "#ffbf19", "#f7c840"],
  vi: ["#ffbd0a", "#fb8090", "#ffd443", "#ff9da8"],
};

function Leaf({ code }: { code: Lang }) {
  if (code === "zh")
    return (
      <>
        <path fill="currentColor" d="M1 29Q3 9 31 3Q21 20 1 29Z" />
        <path d="M1 29Q13 16 27 6" stroke="#27562f" opacity=".55" fill="none" />
        <path d="M3 26Q9 12 26 6Z" fill="#fff" opacity=".35" />
      </>
    );
  if (code === "en")
    return (
      <>
        <path
          fill="currentColor"
          stroke="#d28111"
          d="M16 26L6 27L8 23L1 16L6 15L5 9L12 12L11 7L14 8L16 1L19 8L22 6L21 13L28 9L27 15L31 16L24 23L26 27Z"
        />
        <path
          d="M16 32V8M16 24L6 16M16 23L26 15"
          stroke="#ac5616"
          opacity=".62"
          fill="none"
        />
        <path d="M16 24V3L13 10L8 12Z" fill="#fff3af" opacity=".55" />
      </>
    );
  if (code === "vi")
    return (
      <>
        {[0, 72, 144, 216, 288].map((a) => (
          <path
            key={a}
            transform={`rotate(${a} 16 16)`}
            d="M16 17C2 7 12 -2 16 3C21 -1 29 8 16 17"
            fill="currentColor"
            stroke="#fff3c2"
            strokeOpacity=".62"
          />
        ))}
        <circle cx="16" cy="16" r="5" fill="#fff3a5" />
        <circle cx="16" cy="16" r="2.9" fill="#de7516" />
      </>
    );
  return (
    <path fill="currentColor" d="M9 30C-1 9 14 1 20 2L19 8L26 4Q32 21 9 30" />
  );
}

export function FallingLeaves({ code }: { code: Lang }) {
  const palette = colours[code];
  return (
    <div className="petals" aria-hidden="true">
      <svg width="0" height="0">
        <defs>
          <g id="falling-leaf">
            <Leaf code={code} />
          </g>
        </defs>
      </svg>
      {Array.from({ length: 28 }, (_, i) => (
        <i
          key={i}
          style={
            {
              left: ((i * 43 + 9) % 107) + "%",
              color: palette[i % palette.length],
              animationDelay: -(i * 3.37 + 1) + "s",
              animationDuration: 8 + ((i * 7) % 9) * 0.8 + "s",
              "--drift": -(6 + (i % 6)) + "vw",
              "--size": 0.62 + ((i * 5) % 8) * 0.08,
            } as CSSProperties
          }
        >
          <svg viewBox="0 0 32 32">
            <use href="#falling-leaf" />
          </svg>
        </i>
      ))}
    </div>
  );
}

function Panda({ cub = false }: { cub?: boolean }) {
  return (
    <svg
      className={cub ? "panda cub" : "panda"}
      viewBox="0 0 92 74"
      fill="#262638"
    >
      <ellipse cx="45" cy="69" rx="33" ry="3" fill="#426442" opacity=".18" />
      <g className="bound">
        <g fill="#525269">
          <path className="stride" d="M27 46q-3 17 12 20q7 0 5-6l-7-14Z" />
          <path
            className="stride other"
            d="M50 45q0 23 14 21q8-4-1-10l-2-12Z"
          />
        </g>
        <circle cx="11" cy="37" r="6" />
        <ellipse
          cx="36"
          cy="40"
          rx="29"
          ry="21"
          fill="#fffdf6"
          stroke="#332d35"
          strokeWidth="2.3"
        />
        <path d="M12 40q7 17 37 14l-1 6q-31 3-36-20" fill="#dedce0" />
        <path
          className="stride other"
          d="M30 38C15 29 6 49 10 62C12 71 28 69 23 61L22 58Q37 48 30 38Z"
        />
        <path d="M43 22Q34 43 46 59L60 56L66 37Z" />
        <path
          className="stride"
          d="M45 44Q36 69 52 68Q62 68 57 61Q55 63 61 49Z"
        />
        <g className="nod">
          <circle cx="70" cy="15" r="10" />
          <path
            d="M34 32C36 6 73 4 78 26C80 32 87 32 84 41C80 56 32 60 34 32Z"
            fill="#fffdf6"
            stroke="#302d38"
            strokeWidth="2.4"
          />
          <circle cx="40" cy="18" r="10" />
          <circle cx="40" cy="18" r="5" fill="#565169" />
          <ellipse
            cx="57"
            cy="31"
            rx="8.5"
            ry="10"
            transform="rotate(32 57 31)"
          />
          <ellipse
            cx="75"
            cy="29"
            rx="4"
            ry="6"
            transform="rotate(-23 75 29)"
          />
          <circle cx="60" cy="29" r="2.6" fill="white" />
          <circle cx="76" cy="28" r="1.6" fill="white" />
          <ellipse cx="51" cy="41" rx="5" ry="2.5" fill="#ff9f97" />
          <ellipse cx="72" cy="37" rx="4" ry="2.6" />
          <path
            d="M66 42Q72 47 74 41"
            fill="none"
            stroke="#262638"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {!cub && (
            <g fill="#5b9933">
              <path d="M71 43L90 49" stroke="#529132" strokeWidth="2" />
              <path d="M79 46Q82 35 91 40Q87 46 79 46M79 46Q90 47 89 56Q79 55 79 46" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
function Family() {
  return (
    <div className="pandas">
      <Panda cub />
      <Panda cub />
      <Panda cub />
      <Panda />
    </div>
  );
}

function Bus() {
  return (
    <svg className="london-bus" viewBox="0 0 156 80">
      <ellipse cx="76" cy="76" rx="73" ry="3" fill="#674735" opacity=".2" />
      <g className="coach">
        <path
          fill="#d5263c"
          stroke="#922a39"
          strokeWidth="2"
          d="M6 68V15Q6 4 18 4H123Q140 4 141 18V39L149 48V68Z"
        />
        <path
          d="M10 15Q12 7 21 7H125Q133 7 136 14"
          stroke="#ff9181"
          strokeWidth="3"
          fill="none"
        />
        {[0, 1].map((row) => (
          <g key={row} transform={`translate(13 ${row ? 42 : 16})`}>
            {Array.from({ length: row ? 5 : 6 }, (_, i) => (
              <g key={i} transform={`translate(${i * 20} 0)`}>
                <rect width="16.8" height="14" rx="2" fill="#203956" />
                <path d="M2 2H15V11H2Z" fill="#95cde1" />
                <path d="M3 2H9L4 11H2Z" fill="#effcff" opacity=".75" />
              </g>
            ))}
          </g>
        ))}
        <rect x="10" y="33" width="122" height="6" rx="2" fill="#ffe9b3" />
        <rect x="115" y="32" width="25" height="9" rx="2" fill="#222b43" />
        <text
          x="127"
          y="39"
          fontSize="8"
          fontWeight="bold"
          textAnchor="middle"
          fill="white"
        >
          15
        </text>
        <path
          d="M119 43H139L146 50V56H119Z"
          fill="#7cb9d5"
          stroke="#283248"
          strokeWidth="2"
        />
        <path d="M7 62H147" stroke="#992536" strokeWidth="5" />
        <rect x="141" y="58" width="8" height="5" rx="2" fill="#ffe180" />
        <circle cx="69" cy="56" r="6" fill="#fff2bc" />
        <path d="M61 56H77" stroke="#334877" strokeWidth="4" />
      </g>
      {[33, 119].map((x) => (
        <g key={x} transform={`translate(${x} 66)`}>
          <circle r="11.5" fill="#252a43" />
          <circle r="6.5" fill="#cbd4dd" />
          <path
            className="hub"
            d="M0-6V6M-6 0H6"
            stroke="#738196"
            strokeWidth="2.5"
          />
          <circle r="3" fill="#f6f2ed" />
        </g>
      ))}
    </svg>
  );
}
function Train() {
  return (
    <svg className="train" viewBox="0 0 310 54">
      <path d="M10 46H294" stroke="#574c66" strokeWidth="5" />
      {[0, 1, 2].map((n) => (
        <g key={n} transform={`translate(${n * 100 + 3} 0)`}>
          <path d="M17 12V7H56V12" fill="#8195aa" />
          <path
            d={
              n === 2
                ? "M0 45V15Q0 10 6 10H80Q99 9 104 39Q104 45 96 45Z"
                : "M0 45V16Q0 10 6 10H90Q96 10 96 16V45Z"
            }
            fill="#fffefa"
            stroke="#776b80"
            strokeWidth="2"
          />
          <path d="M2 36H95" stroke="#ef6996" strokeWidth="7" />
          {Array.from({ length: n === 2 ? 4 : 5 }, (_, j) => (
            <g key={j} transform={`translate(${6 + j * 18} 17)`}>
              <rect width="13" height="12" rx="2" fill="#476982" />
              <path d="M2 2H10L5 9H2Z" fill="#93c6db" />
            </g>
          ))}
          {n === 2 && <path d="M82 16H92Q98 22 100 30H83Z" fill="#355368" />}
          {[17, 78].map((x) => (
            <circle key={x} cx={x} cy="46" r="6" fill="#443e55" />
          ))}
        </g>
      ))}
    </svg>
  );
}

function Dragon() {
  return (
    <svg
      className="dragon"
      viewBox="0 0 278 84"
      fill="#f4b01d"
      stroke="#ae4213"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <g transform="translate(44 43)">
        <g className="dragon-wave">
          <path
            d="M5-1C-6-16-17 1-39-15Q-36-5-24-1L-38 0Q-23 13-8 5L-17 14Q-4 11 5-1Z"
            fill="#e74124"
          />
          <path d="M4 0Q-16-7-26-5Q-16 5 4 0Z" fill="#ffd65a" stroke="none" />
        </g>
      </g>
      {Array.from({ length: 24 }, (_, i) => {
        const r = Math.min(1, 0.42 + i * 0.064);
        return (
          <g key={i} transform={`translate(${45 + i * 7.5} 43)`}>
            <g
              className="dragon-wave"
              style={{ animationDelay: -i * 0.072 + "s" }}
            >
              <g transform={`scale(${r})`}>
                {(i === 6 || i === 19) && (
                  <g>
                    <path d="M2 3L-11 14L-6 22L-14 28L-7 26L-4 30L-2 24L5 27L1 21L-2 16L9 7Z" />
                    <path d="M-6 12L-21 8L-11 18" fill="#ea3d24" />
                  </g>
                )}
                <path d="M-8-6L-16-18Q-4-17 6-6" fill="#e94a26" />
                <circle r="10.8" />
                <path
                  d="M-9-2Q-5-8 3-5M-9 3Q-5-3 3 0"
                  fill="none"
                  stroke="#fff294"
                  strokeWidth="2"
                />
                <path d="M-8 6Q-4 11 5 9L6 5Z" fill="#fff2bd" stroke="none" />
              </g>
            </g>
          </g>
        );
      })}
      <g transform="translate(224 41)">
        <g className="dragon-wave" style={{ animationDelay: "-1.728s" }}>
          <path
            d="M-2-7Q-21-7-39-22Q-16-14-24-29M-10-10L-11-24"
            fill="none"
            stroke="#9f4b20"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            fill="#e43423"
            d="M5-12Q-9-24-39-22L-26-14L-47-17Q-37-4-19-4L-35 3L-14 7L-26 15L-4 11L-13 23Q8 19 16 3Z"
          />
          <path d="M-8-10Q-21-19-29-13Q-19-5-8-3M-8-13Q9-24 15-9Q19-4 29-9Q40-8 32 3L13 6L25 10Q18 20 3 14Q-15 8-8-13Z" />
          <path d="M4 2Q7 14 22 10L12 5L29 1Z" fill="#892426" />
          <path d="M11 3L14 8L17 2M23 2L26 6L28 1" fill="#fff" stroke="none" />
          <path d="M-8-15L12-9Q5 2-8-15Z" fill="white" stroke="#70351f" />
          <circle cx="6" cy="-9" r="3" fill="#322839" />
          <circle cx="29" cy="-5" r="2" fill="#9e391c" />
          <path
            d="M-12-16Q-3-22 9-13M0 9L-9 24L5 18L2 28L15 15"
            fill="#ff6725"
          />
          <path
            d="M25-3Q36-24 47-11M20 4Q46 20 44 6Q42 1 39 6"
            fill="none"
            stroke="#ce671c"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
}

function Scenery({ code }: { code: Lang }) {
  if (code === "vi")
    return (
      <svg className="horizon" viewBox="0 0 480 72">
        <circle cx="385" cy="31" r="24" fill="#ffc177" />
        {[0, 1, 2].map((i) => (
          <g
            key={i}
            transform={`translate(${[8, 165, 333][i]} ${[49, 30, 60][i]})`}
            fill="#fffdf3"
            stroke="#f7b774"
            strokeWidth="1.6"
          >
            <path d="M0 0Q7-8 28-7C24-29 57-33 59-15Q78-23 81-7L133 0Z" />
            <path
              d="M65 0H44C32 0 34-14 42-14Q51-14 47-8M88 6H115M12 7H50"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        ))}
        <path
          d="M0 74Q30 46 69 64Q99 41 131 65Q156 57 165 68L480 71"
          fill="#f9c489"
        />
      </svg>
    );
  if (code === "en")
    return (
      <svg className="horizon" viewBox="0 0 480 72" fill="#b8b9d0">
        <path
          d="M0 62V48H25V28L39 19L54 28V48H72V38H89V55H145V36L154 30L163 36V50H224V40H251V48H300V36L308 26L316 36V41H394V28H412V50H476V66Z"
          opacity=".56"
        />
        <path d="M325 68V37L332 28L337 37H380L387 28L394 37V68ZM410 68V31H429V44H455L463 31L470 45V68Z" />
        <path d="M392 68V21L397 21L402 2L408 21H412V68" fill="#8c8eab" />
        <circle cx="402" cy="31" r="8" fill="#fff1bd" />
        <path
          d="M402 26V31L406 33"
          stroke="#797b9d"
          strokeWidth="2"
          fill="none"
        />
        {[8, 70, 255, 291].map((x, i) => (
          <g
            key={x}
            transform={`translate(${x} 35) scale(${i % 2 ? 0.76 : 1})`}
          >
            <path d="M0 3L1 42" stroke="#a1755c" strokeWidth="3" />
            <path
              d="M0-21C-14-21-9-6-15 1Q-19 18 0 17Q17 19 13 5Q10-22 0-21"
              fill={i % 2 ? "#efac4c" : "#ffcd67"}
            />
          </g>
        ))}
      </svg>
    );
  if (code === "zh")
    return (
      <svg className="horizon" viewBox="0 0 480 72">
        <circle cx="115" cy="30" r="20" fill="#f8d490" />
        <path
          d="M0 58Q18 54 65 21T125 32T187 49Q240 2 262 34Q284 56 323 25Q355-1 371 26L480 52V72H0"
          fill="#cfdabc"
        />
        <path
          d="M0 69Q41 33 123 54T283 53Q361 23 400 48L480 33V72H0"
          fill="#97b193"
        />
        {[16, 40, 428, 458].map((x, i) => (
          <g key={x} transform={`translate(${x} 0) rotate(${i % 2 ? 6 : -6})`}>
            <path
              d="M0 0V78"
              stroke="#68885a"
              strokeWidth="6"
              strokeDasharray="20 2"
            />
            <path
              d="M0 19Q16 2 39 12Q20 13 0 19M0 20Q21 18 32 33Q14 29 0 20M0 38Q-14 17-37 12Q-30 25 0 38M0 37Q-16 32-22 51Q-11 48 0 37"
              fill="#527846"
            />
          </g>
        ))}
      </svg>
    );
  return (
    <svg className="horizon" viewBox="0 0 480 72">
      <circle cx="365" cy="27" r="21" fill="#ffbcb4" />
      <path d="M200 63Q257 53 292 17H322Q345 47 432 63" fill="#9bb2d1" />
      <path
        d="M275 33L292 17H322L338 32L316 26L309 33L301 26L290 31L291 26Z"
        fill="white"
      />
      <path
        d="M0 54Q51 23 109 43T204 45Q248 41 278 54Q308 46 366 53L480 28V64H0"
        fill="#9cc3c5"
      />
      {[14, 65, 115, 399, 439, 465].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i % 2 ? 37 : 28})`}>
          <path d="M0 0V40" stroke="#a27e87" strokeWidth="5" />
          <path
            d="M-22 5Q-29-6-15-11Q-12-26 5-19Q21-20 21-6Q35 11 12 12Q-2 20-10 11Q-26 15-22 5"
            fill={i % 2 ? "#ffc5d8" : "#ffa7c4"}
          />
          <path d="M-18 0Q-13-25 12-13L-1-9L4-3L-8-6Z" fill="#ffe1ee" />
        </g>
      ))}
    </svg>
  );
}

export function Journey({ code }: { code: Lang }) {
  const Traveller = { ja: Train, zh: Family, en: Bus, vi: Dragon }[code];
  return (
    <div className="journey" aria-hidden="true">
      <Scenery code={code} />
      <div className="traveller">
        <Traveller />
      </div>
    </div>
  );
}
