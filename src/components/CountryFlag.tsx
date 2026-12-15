interface CountryFlagProps {
  cca2: string;
  className?: string;
}

export function CountryFlag({ cca2, className = '' }: CountryFlagProps) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}flags/${cca2.toLowerCase()}.svg`}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      className={`country-flag ${className}`}
    />
  );
}
