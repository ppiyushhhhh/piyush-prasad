# Digital Business Card

- **Route**: `/card` (`https://www.piyushprasad.in/card`, `src/routes/card.tsx`)
- **vCard Endpoint**: `GET /api/contact/vcard` (`src/routes/api/contact/vcard.ts`) returning `Piyush-Prasad.vcf` (`text/vcard; charset=utf-8`, vCard 3.0, CRLF line endings).
- **QR Code**: Generated locally in the browser using `qrcode` encoding `https://www.piyushprasad.in/card` with PNG (`Piyush-Prasad-QR.png`) and SVG (`Piyush-Prasad-QR.svg`) downloads. Zero external QR APIs are called.
- **Sharing**: Uses `navigator.share` when available with a fallback dialog (Copy Link, WhatsApp, LinkedIn, Email).
