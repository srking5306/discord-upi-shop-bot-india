# Discord UPI Shop Bot (India) — Auto-Role via FamPay Gateway

Accept automated **UPI payments (GPay, PhonePe, Paytm, FamPay)** inside your Indian Discord server with **0% fee** and **no GST/business KYC** using [SR King FamPay Gateway](https://fampaygateway.lovable.app) and the official `fampay-gateway` npm SDK.

## Features
- `/buyvip` slash command generates a dynamic UPI QR and payment link
- Instant HMAC-SHA256 signed webhook verification (`payment.verified`)
- Automatically assigns Discord VIP / Donor / Store roles on payment
- 100% free, direct to your own UPI account

## Quick Start
```bash
npm install
cp .env.example .env
npm start
```

## Links
- Live Gateway & Dashboard: https://fampaygateway.lovable.app
- Discord UPI Guide: https://fampaygateway.lovable.app/guides/discord-bot-upi-payment-gateway-india
- Free UPI QR & Webhook Tools: https://fampaygateway.lovable.app/tools
- Official npm SDK: https://www.npmjs.com/package/fampay-gateway
- Official Python SDK: https://pypi.org/project/fampaygateway/
