import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  /** Si omis ou `false`, logo non cliquable (barre de tâche, etc.). */
  href?: string | false;
  /** Classes sur le conteneur / lien */
  className?: string;
  /** Classes sur l’image (taille) */
  imageClassName?: string;
  priority?: boolean;
};

/** Logo officiel Aksantiship (`/logo.png`) — usage cohérent sur tout le site. */
export function BrandLogo({
  href = "/",
  className = "",
  imageClassName = "h-8 w-auto max-w-[9.5rem] sm:h-9 sm:max-w-[11rem]",
  priority = false,
}: BrandLogoProps) {
  const image = (
    <Image
      src="/logo.png"
      alt="Aksantiship"
      width={180}
      height={48}
      className={imageClassName}
      priority={priority}
    />
  );

  if (!href) {
    return <span className={`inline-flex items-center ${className}`.trim()}>{image}</span>;
  }

  return (
    <Link href={href} className={`inline-flex min-w-0 shrink items-center ${className}`.trim()}>
      {image}
    </Link>
  );
}
