# Pulse Heart Rate Monitor

A real-time heart rate dashboard built with Web Bluetooth. Connect a compatible Bluetooth heart rate monitor to view heart rate trends, average and maximum readings, and heart rate zones.

 **picture-in-picture mode.**

Live demo: [Pulse Heart Rate Monitor](https://cardiac-pulse.vercel.app).

 <!-- The application also displays HRV (Heart Rate Variability) and device statistics. -->

## Requirements

- Node.js 20 or later (`.nvmrc` specifies Node.js 26)
- A browser that supports Web Bluetooth; the latest Chrome or Edge is recommended, Safari is not supported.
- A Bluetooth heart rate monitor.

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