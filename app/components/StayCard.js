import Link from "next/link";
import { money } from "./data";

const plural = (n, one, many) => `${n} ${Number(n) === 1 ? one : many}`;

const Svg = ({ children }) => (
  <svg
    className="scard-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const CheckIcon = () => (
  <Svg>
    <path d="m5 12 4 4L19 6" />
  </Svg>
);

const PinIcon = () => (
  <Svg>
    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </Svg>
);

const BedIcon = () => (
  <Svg>
    <path d="M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7M3 15h18M7 9V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2" />
  </Svg>
);

const BathIcon = () => (
  <Svg>
    <path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3ZM6 12V6a2 2 0 0 1 2-2h1M8 19l-1 2M16 19l1 2" />
  </Svg>
);

const GuestsIcon = () => (
  <Svg>
    <path d="M16 20v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM20 20v-1a4 4 0 0 0-3-3.9M15.5 4.2a3.5 3.5 0 0 1 0 6.6" />
  </Svg>
);

const ArrowIcon = () => (
  <Svg>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Svg>
);

export default function StayCard({ stay }) {
  return (
    <Link href={`/stays/${stay.slug}`} className="scard">
      <div className="scard-media">
        <img
          className="scard-img"
          src={stay.image}
          alt={`${stay.name}, ${stay.location}`}
          loading="lazy"
          decoding="async"
        />

        {stay.tag && <span className="scard-tag">{stay.tag}</span>}

        <span className="scard-verified">
          <CheckIcon />
          Verified
        </span>

        <span className="scard-price">
          {money(stay.price)}
          <small> / night</small>
        </span>
      </div>

      <div className="scard-body">
        <h3 className="scard-name">{stay.name}</h3>

        <p className="scard-loc">
          <PinIcon />
          {stay.location}
        </p>

        <ul className="scard-specs">
          <li>
            <BedIcon />
            {plural(stay.bed, "bed", "beds")}
          </li>
          <li>
            <BathIcon />
            {plural(stay.bath, "bath", "baths")}
          </li>
          <li>
            <GuestsIcon />
            {plural(stay.guests, "guest", "guests")}
          </li>
        </ul>

        <div className="scard-foot">
          <span>View stay</span>
          <span className="scard-go">
            <ArrowIcon />
          </span>
        </div>
      </div>
    </Link>
  );
}