# Pulse Heart Rate Monitor

A real-time heart rate dashboard built with Vue 3 and Web Bluetooth. Connect a compatible Bluetooth heart rate monitor to view heart rate trends, average and maximum readings, and heart rate zones. Battery level is also displayed when the device exposes the Bluetooth Battery Service.

The interface supports Simplified Chinese, English, and Japanese. It selects an initial language based on your browser settings, and lets you switch languages manually. Your selection is saved in the browser.

## Requirements

- Node.js 20 or later (`.nvmrc` specifies Node.js 26)
- pnpm
- A browser that supports Web Bluetooth; the latest Chrome or Edge is recommended
- A Bluetooth heart rate monitor. Battery display requires the device to support the Bluetooth Battery Service

Web Bluetooth requires a secure context. Use `localhost` for local development and HTTPS for deployed sites.

## Getting Started

```sh
pnpm install
pnpm dev
```

Open the local URL printed by Vite, click **Connect Bluetooth Device**, and select your heart rate monitor. The browser will ask for permission to access the device.

## Build

```sh
pnpm build
pnpm preview
```

The production build is output to `dist/`.
