# Deployment and Environment

## Environment variable names (owner supplies secure values)

```dotenv
NEXT_PUBLIC_SITE_URL=
CMS_URL=
CMS_READ_TOKEN=
DATABASE_URL=
MAIL_PROVIDER_API_KEY=
INQUIRY_RECIPIENT_EMAIL=
REVIEW_NOTIFICATION_EMAIL=
TURNSTILE_SECRET_KEY=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
OBJECT_STORAGE_ENDPOINT=
OBJECT_STORAGE_BUCKET=
OBJECT_STORAGE_ACCESS_KEY=
OBJECT_STORAGE_SECRET_KEY=
```

Never commit secrets or expose server values to client bundles.

## Environments

Local: seed content and mock mail. Staging: real CMS, test inbox and isolated uploads. Production: persistent DB, backups, object storage, TLS, logging and alerts.

## Release procedure

1. Back up current site, database, assets and hosting config.
2. Build in staging against cloned content.
3. Verify all 18 services, 11 projects, locale pages, media, forms and redirects.
4. Run automated/manual QA.
5. Freeze migration, export database and media manifest.
6. Deploy; smoke-test home/service/project/contact routes and forms.
7. Monitor mail delivery, 404s and field performance.
8. Keep rollback snapshot until acceptance is signed.

Repository, domain host, deployment target, CRM, mail provider, DNS and production credentials were not supplied. Decide after repository inspection and owner confirmation.
