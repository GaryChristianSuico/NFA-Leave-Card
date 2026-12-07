import nfaLogoUrl from '../assets/nfa-logo.svg';

interface NfaLogoProps {
  className?: string;
}

export function NfaLogo({ className = 'w-11 h-11' }: NfaLogoProps) {
  return (
    <img
      src={nfaLogoUrl}
      alt="National Food Authority logo"
      className={`${className} shrink-0 object-contain select-none`}
      draggable={false}
    />
  );
}
