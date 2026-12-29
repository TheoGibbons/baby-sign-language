import Link from "next/link";
import Image from "next/image";

export default function LogoLink({href = "/", label = "Random sign"}) {
  return (
    <Link href={href} title={label} className="shrink-0 rounded-xl">
      <Image src="/static/images/logo.png" alt={label} width={50} height={50} priority={true} className="size-11 sm:size-[50px]"/>
    </Link>
  );
}
