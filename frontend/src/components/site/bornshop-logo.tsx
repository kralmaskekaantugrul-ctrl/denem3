import Image from "next/image";

export function BornshopLogo({ className = "size-12" }: { className?: string }) {
  return (
    <div className={`${className} flex items-center justify-center dark:bg-slate-100 dark:rounded-[1rem] dark:p-1 dark:shadow-md transition-colors`}>
      <Image
        src="/assets/media/bornshop-logo.jpeg"
        alt="Born Shop Logo"
        width={160}
        height={160}
        unoptimized
        className="size-full object-contain mix-blend-multiply dark:mix-blend-normal"
      />
    </div>
  );
}
