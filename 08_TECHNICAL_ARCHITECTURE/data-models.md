# Data Models

## Service

```json
{
  "id": "facade-works", "slug": "facade-works", "locale": "az",
  "title": "Fasad işləri", "sourceTitle": "Fasad işləri",
  "sourceUrl": "https://ozaluminum.az/az/service/facade-works",
  "sourceDescription": "raw source copy", "approvedDescription": null,
  "features": [], "heroMedia": null, "gallery": [],
  "relatedProjectIds": [], "technicalDocuments": [],
  "contentStatus": "approved|needs-owner-input|draft"
}
```

## Project

```json
{
  "id": "sea-breeze-marina-village", "slug": "sea-breeze-marina-village",
  "locale": "az", "name": "Sea Breeze Marina Village",
  "sourceUrl": "https://ozaluminum.az/az/project/sea-breeze-marina-village",
  "projectContext": "source property description, not a company scope claim",
  "ozaluminumScope": null, "locationText": "source-provided address",
  "serviceIds": ["aluminium-facade", "aluminum-windows-and-doors"],
  "gallery": [], "completionDate": null, "contentStatus": "needs-owner-input"
}
```

## Other models

- `Partner`: id, name, logoAssetId, website, usagePermissionStatus, displayOrder, published.
- `Testimonial`: id, name, roleCompany, quote, rating, imageAssetId, consentStatus, moderationStatus, locale.
- `Location`: id, label, address, phone, email, latitude, longitude, openingHours, mapVerifiedAt. Office and showroom are separate records.
- `Media`: id, sourceUrl, originalFilename, localPath, mimeType, width, height, fileSize, checksum, altText, assetType, rightsStatus, entityRelations, isGeneratedConcept.
- `Inquiry`: id, name, email, phone, projectType, location, serviceIds, message, attachments, locale, consent, status, createdAt, deliveryStatus.
- `ReviewSubmission`: identity/review fields plus rating, imageAssetId, moderationStatus, consent and createdAt.
- `TechnicalDocument`: id, title, documentType, serviceId, language, revision, publishedAt, fileAssetId, approvalStatus.

## Data quality rules

Stable IDs across locales. Preserve raw source content. Never use a property-description field as the company's own project scope. Every technical spec requires source document, reviewer and approval date. Every media item requires provenance and rights status.
