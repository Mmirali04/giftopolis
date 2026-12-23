export default function Logo({ city = '#35191A' }) {
  return (
    <a className="logo" href="#top" aria-label="Giftopolis, наверх">
      <svg viewBox="0 0 34 34" aria-hidden="true">
        <path d="M6 17V9h6v8M14 17V4h6v13M22 17v-6h6v6" fill={city} />
        <path d="M3 16h28v15H3z" fill="#F2A9BA" />
        <path d="M14 16h6v15h-6z" fill="#BE1637" />
      </svg>
      Giftopolis
    </a>
  );
}
