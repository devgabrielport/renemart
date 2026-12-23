# ReneMart

AI-assisted product sourcing storefront for US customers.

## Stack
- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase (planned: database and private image storage)
- OpenAI vision (planned: product identification)
- Visual search and authorized supplier integrations (planned)

## Getting started
```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Current implementation status
The initial responsive storefront and local image-preview flow are in place. The image upload currently stays in the browser; it does not call an AI service or claim to have searched suppliers.

## Planned workflow
1. Customer uploads a product image.
2. Server-side vision model identifies the product and extracts searchable attributes.
3. Visual and text search discover candidate matches.
4. Authorized supplier sources are checked for listing details, variants, MOQ, price and availability.
5. The pricing service calculates supplier unit price × 2.5, excluding shipping.
6. Customer submits contact and delivery details.
7. Order is stored with status `awaiting_shipping_quote`.
8. Anetra confirms shipping and the final amount before payment.
9. Customer pays using Anetra's Cash App destination and submits proof.
10. Proof and order details are delivered to Anetra through an approved WhatsApp integration or a manual WhatsApp handoff.

## Required environment variables (when integrations are added)
Copy `.env.example` to `.env.local` and fill in credentials locally. Never commit secrets.

## Important
- Supplier search results are not proof of stock. Availability and price must be checked against an authorized supplier source before being shown as confirmed.
- Shipping is quoted separately by Anetra.
- Cash App payment is not automatically verified by a redirect or screenshot. Payment status must remain pending until Anetra verifies receipt.
- No admin dashboard is part of this project.

## Supabase setup
1. Create a Supabase project.
2. Apply `supabase/migrations/0001_initial_schema.sql` in the Supabase SQL editor or through the Supabase CLI.
3. Copy the project URL and service role key into your local `.env.local` file.
4. Keep the service role key server-side only. The database tables and storage buckets intentionally have no public access policies.

## Current status
The initial database schema is committed. The customer-facing upload is currently a local browser preview only. AI recognition, supplier verification, order creation, payment-proof uploads and WhatsApp delivery still need their server routes and provider credentials before they can be used in production.
