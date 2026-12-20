
import { cookieStorage, createStorage } from 'wagmi';
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi';
import { mainnet } from '@reown/appkit/networks';
import type { AppKitNetwork } from '@reown/appkit/networks';

const envProjectId = process.env.NEXT_PUBLIC_PROJECT_ID;

if (!envProjectId?.trim()) {
  throw new Error(
    'Missing NEXT_PUBLIC_PROJECT_ID. Add your Reown Project ID to .env.local'
  );
}

export const projectId = envProjectId;

export const networks: [AppKitNetwork, ...AppKitNetwork[]] = [mainnet];

export const wagmiAdapter = new WagmiAdapter({
  projectId,
  networks,
  ssr: true,
  storage: createStorage({
    storage: cookieStorage,
  }),
});

export const config = wagmiAdapter.wagmiConfig;

export const vaultiqWalletIds = [
  '4622a2b2d6af1c9844944291e5e7351a6aa24cd7b23099efac1b2fd875da31a0',
  '0b415a746fb9ee99cce155c2ceca0c6f6061b1dbca2d722b3ba16381d0562150',
  '8a0ee50d1f22f6651afcae7eb4253e52a3310b90af5daef78a8c4929a9bb99d4',
  '971e689d0a5be527bac79629b4ee9b925e82208e5168b733496a09c0faed0709',
  'd0ca99ff52b99abc48743dad0f7fc891e041be73574f7fac4afe5d4bb83845c8',
] as const;

export type VaultiqWalletId = (typeof vaultiqWalletIds)[number];


// import { cookieStorage, createStorage } from 'wagmi';
// import { WagmiAdapter } from '@reown/appkit-adapter-wagmi';
// import { bsc } from '@reown/appkit/networks';
// import type { AppKitNetwork } from '@reown/appkit/networks';

// const envProjectId = process.env.NEXT_PUBLIC_PROJECT_ID;

// if (!envProjectId?.trim()) {
//   throw new Error(
//     'Missing NEXT_PUBLIC_PROJECT_ID. Add your Reown Project ID to .env.local'
//   );
// }

// export const projectId = envProjectId;

// // Non-empty mutable network tuple
// export const networks: [AppKitNetwork, ...AppKitNetwork[]] = [bsc];

// // Pass a mutable array to Reown
// export const wagmiAdapter = new WagmiAdapter({
//   projectId,
//   networks: networks,
//   ssr: true,
//   storage: createStorage({
//     storage: cookieStorage,
//   }),
// });

// export const config = wagmiAdapter.wagmiConfig;

// export const vaultiqWalletIds = [
//   '4622a2b2d6af1c9844944291e5e7351a6aa24cd7b23099efac1b2fd875da31a0',
//   '0b415a746fb9ee99cce155c2ceca0c6f6061b1dbca2d722b3ba16381d0562150',
//   '8a0ee50d1f22f6651afcae7eb4253e52a3310b90af5daef78a8c4929a9bb99d4',
//   '971e689d0a5be527bac79629b4ee9b925e82208e5168b733496a09c0faed0709',
//   'd0ca99ff52b99abc48743dad0f7fc891e041be73574f7fac4afe5d4bb83845c8',
// ] as const;

// export type VaultiqWalletId = (typeof vaultiqWalletIds)[number];
