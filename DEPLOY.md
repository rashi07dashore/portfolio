# Deploy: S3 + CloudFront

1. **Build:** `SITE_URL=https://yourdomain.com FORM_ENDPOINT=https://formspree.io/f/XXXX npm run build`
2. **Bucket:** create a private S3 bucket; front it with CloudFront using Origin Access Control.
3. **Directory URLs:** add a CloudFront Function (viewer-request) rewriting URIs ending in `/` to `/index.html`, and set the custom error response 404 → `/404.html`.
4. **HTTPS / domain:** request an ACM certificate in `us-east-1`, attach it and your domain (CNAME/ALIAS) to the distribution.
5. **Ship:** `S3_BUCKET=my-bucket CF_DISTRIBUTION_ID=EXXXX npm run deploy`

## Contact form backend
- **Option B (default, simplest):** create a Formspree or Web3Forms form, set `FORM_ENDPOINT`. Add a Cloudflare Turnstile site key via `TURNSTILE_SITE_KEY` for spam protection.
- **Option A (AWS):** API Gateway + Lambda + SES (verified identity for dash.rashi07@gmail.com) + DynamoDB for storage, with throttling on the stage for rate limiting. Point `FORM_ENDPOINT` at the API URL; the form POSTs JSON `{name,email,subject,company,role,message,consent}`. Infrastructure code is not included yet.

Without an endpoint the form falls back to opening the visitor's email client.
