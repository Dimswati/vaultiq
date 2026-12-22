"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppKit } from "@reown/appkit/react";
import { useAccount } from "wagmi";
import { LockKeyhole } from "lucide-react";

const BSC_CHAIN_ID = 56;

export default function Page() {
  const { open } = useAppKit();
  const { isConnected, chainId } = useAccount();
  const router = useRouter();

  const isCorrectNetwork = chainId === BSC_CHAIN_ID;

  useEffect(() => {
    if (isConnected && isCorrectNetwork) {
      router.replace("/dashboard");
    }
  }, [isConnected, isCorrectNetwork, router]);

  return (
    <main className="min-h-screen bg-[#08090b] text-white">
      {/* Navigation */}
      <header className="h-[72px] border-b border-white/[0.07] bg-[#090a0c]">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-5 sm:px-8">
          {/* Vaultiq Logo */}
          <a
            href="/"
            className="flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-2"
          >
            <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-cyan-400 text-[11px] font-bold text-cyan-300">
              V
            </div>

            <span className="text-sm font-bold tracking-tight">
              Vault<span className="text-cyan-400">iq</span>
            </span>
          </a>

          {/* Security status */}
          <div className="flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.7)]" />
            <span className="text-[10px] text-slate-400">
              Secure application
            </span>
          </div>
        </div>
      </header>

      {/* Connection screen */}
      <section className="flex min-h-[calc(100svh-72px)] items-center justify-center px-4 py-12">
        <div className="w-full max-w-[360px] rounded-[17px] border border-white/[0.09] bg-gradient-to-br from-[#191a1d] to-[#101113] p-5 shadow-[0_20px_70px_rgba(0,0,0,0.35)] sm:max-w-[342px] sm:p-5">
          {/* Secure access label */}
          <div className="mb-4 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.65)]" />

            <span className="text-[10px] font-semibold text-cyan-300">
              Secure application access
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-xl font-semibold tracking-tight">
            Connect your wallet
          </h1>

          <p className="mt-2 text-[11px] leading-[18px] text-slate-400">
            Connect your wallet to access your BEP-20 USDT balance and
            continue to your Vaultiq dashboard.
          </p>

          {/* Network */}
          <div className="mt-4 flex items-center justify-between border-y border-white/[0.07] py-3">
            <span className="text-[10px] text-slate-500">
              Supported network
            </span>

            <span className="text-[10px] font-semibold text-slate-200">
              BNB Smart Chain
            </span>
          </div>

          {/* Connect button */}
          <button
            onClick={() => open()}
            className="mt-3.5 flex h-[41px] w-full items-center justify-center rounded-md border border-cyan-300/40 bg-gradient-to-r from-cyan-300 to-blue-500 text-[12px] font-bold text-[#071014] shadow-[0_0_18px_rgba(34,211,238,0.10)] transition-all duration-200 hover:brightness-110 active:scale-[0.99]"
          >
            Connect wallet
          </button>

          {/* Wrong network notice */}
          {isConnected && !isCorrectNetwork && (
            <div className="mt-3 rounded-lg border border-amber-400/20 bg-amber-400/[0.05] p-3">
              <p className="text-[10px] font-semibold text-amber-300">
                Unsupported network
              </p>

              <p className="mt-1 text-[9px] leading-[15px] text-slate-400">
                Please switch your wallet to BNB Smart Chain (Chain ID 56)
                to continue.
              </p>
            </div>
          )}

          {/* Security notice */}
          <div className="mt-3.5 flex items-start gap-2">
            <LockKeyhole
              size={12}
              className="mt-0.5 shrink-0 text-cyan-400"
            />

            <p className="text-[9px] leading-[15px] text-slate-500">
              Never share your recovery phrase or private key.
              Vaultiq will never ask for either.
            </p>
          </div>

          {/* Connection information */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[9px] text-slate-500">
            <span className="font-medium text-slate-400">
              WalletConnect
            </span>

            <span>•</span>

            <span>BNB Smart Chain</span>

            <span>•</span>

            <span>USDT (BEP-20)</span>

            <span>•</span>

            <span>Read-only access</span>
          </div>
        </div>
      </section>
    </main>
  );
}

// "use client";

// import { useEffect } from "react";
// import { useRouter } from "next/navigation";
// import { useAppKit } from "@reown/appkit/react";
// import { useAccount } from "wagmi";
// import { LockKeyhole } from "lucide-react";

// export default function page() {
//   const { open } = useAppKit();
//   const { isConnected } = useAccount();
//   const router = useRouter();

//   useEffect(() => {
//     if (isConnected) {
//       router.replace("/dashboard");
//     }
//   }, [isConnected, router]);

//   return (
//     <main className="min-h-screen bg-[#08090b] text-white">

//       {/* Navigation */}
//       <header className="h-[72px] border-b border-white/[0.07] bg-[#090a0c]">
//         <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-5 sm:px-8">

//           {/* Vaultiq Logo */}
//           <a
//             href="/"
//             className="flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-2"
//           >
//             <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-cyan-400 text-[11px] font-bold text-cyan-300">
//               V
//             </div>

//             <span className="text-sm font-bold tracking-tight">
//               Vault<span className="text-cyan-400">iq</span>
//             </span>
//           </a>

//           {/* Security status */}
//           <div className="flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-2">
//             <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.7)]" />
//             <span className="text-[10px] text-slate-400">
//               Secure application
//             </span>
//           </div>

//         </div>
//       </header>

//       {/* Connection screen */}
//       <section className="flex min-h-[calc(100svh-72px)] items-center justify-center px-4 py-12">

//         <div className="w-full max-w-[360px] rounded-[17px] border border-white/[0.09] bg-gradient-to-br from-[#191a1d] to-[#101113] p-5 shadow-[0_20px_70px_rgba(0,0,0,0.35)] sm:max-w-[342px] sm:p-5">

//           {/* Secure access label */}
//           <div className="mb-4 flex items-center gap-2">
//             <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.65)]" />

//             <span className="text-[10px] font-semibold text-cyan-300">
//               Secure application access
//             </span>
//           </div>

//           {/* Heading */}
//           <h1 className="text-xl font-semibold tracking-tight">
//             Connect your wallet
//           </h1>

//           <p className="mt-2 text-[11px] leading-[18px] text-slate-400">
//             Connect to load your account and continue to your dashboard.
//           </p>

//           {/* Network */}
//           <div className="mt-4 flex items-center justify-between border-y border-white/[0.07] py-3">
//             <span className="text-[10px] text-slate-500">
//               Network
//             </span>

//             <span className="text-[10px] font-semibold text-slate-200">
//               Ethereum Mainnet
//             </span>
//           </div>

//           {/* Connect button */}
//           <button
//             onClick={() => open()}
//             className="mt-3.5 flex h-[41px] w-full items-center justify-center rounded-md border border-cyan-300/40 bg-gradient-to-r from-cyan-300 to-blue-500 text-[12px] font-bold text-[#071014] shadow-[0_0_18px_rgba(34,211,238,0.10)] transition-all duration-200 hover:brightness-110 active:scale-[0.99]"
//           >
//             Connect wallet
//           </button>

//           {/* Security notice */}
//           <div className="mt-3.5 flex items-start gap-2">
//             <LockKeyhole
//               size={12}
//               className="mt-0.5 shrink-0 text-cyan-400"
//             />

//             <p className="text-[9px] leading-[15px] text-slate-500">
//               Never share your recovery phrase or private key.
//               Vaultiq will never ask for either.
//             </p>
//           </div>

//           {/* Connection information */}
//           <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[9px] text-slate-500">
//             <span className="font-medium text-slate-400">
//               WalletConnect
//             </span>

//             <span>•</span>

//             <span>Ethereum Mainnet</span>

//             <span>•</span>

//             <span>Read-only access</span>
//           </div>

//         </div>
//       </section>
//     </main>
//   );
// }
