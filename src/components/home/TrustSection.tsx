import { Shield, Lock, EyeOff, FileCheck2 } from "lucide-react";

export function TrustSection() {
  const coreTrustItems = [
    { icon: Shield, text: "Private Workspace" },
    { icon: Lock, text: "Encrypted Vault" },
    { icon: EyeOff, text: "Never Used to Train Models" },
    { icon: FileCheck2, text: "Source-Verified Findings" },
  ];

  const marqueeItems = [
    ...coreTrustItems,
    ...coreTrustItems,
    ...coreTrustItems,
    ...coreTrustItems,
    ...coreTrustItems,
    ...coreTrustItems,
  ];

  return (
    <section className="w-full border-y border-[#D1D1D6] bg-[#EBEBEF] py-2 sm:py-4 overflow-hidden relative flex items-center h-11 sm:h-12 md:h-14 mt-3 sm:mt-4 md:mt-6">
      <div className="absolute left-0 top-0 bottom-0 w-8 sm:w-16 md:w-32 bg-gradient-to-r from-[#EBEBEF] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-8 sm:w-16 md:w-32 bg-gradient-to-l from-[#EBEBEF] to-transparent z-10 pointer-events-none" />

      <div className="animate-marquee flex flex-nowrap items-center whitespace-nowrap cursor-default">
        {marqueeItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <div key={index} className="flex items-center">
              <div className="flex items-center gap-2 sm:gap-2.5 mx-6 sm:mx-8 md:mx-12">
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#000000] shrink-0" />
                <span className="text-[9px] sm:text-[10px] md:text-xs font-bold tracking-widest uppercase text-[#666666]">
                  {item.text}
                </span>
              </div>
              <span className="text-[#D1D1D6] font-light text-[10px] md:text-xs">|</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
