# Social content

Social assets and campaign work live together here.

| Folder | Contents |
| --- | --- |
| `insta-logo/` | Existing Instagram logo |
| `insta-post-images/` | Existing final image archive; new images still require exact-image approval |
| `sticker/` | Existing sticker artwork |
| `trier-bier-festival-2026/` | Trier festival post packages, source files, and evidence |
| `campaigns/2026-q4/` | Local campaign plans, production versions, and publication tracker |
| `visibility-cockpit/` | Visibility Cockpit application and its local operational workspace |

## Folder relocation

On 2 December 2026, the four asset folders previously under `outreach/` moved
directly into `social/`, retaining their names and all existing files:

```text
outreach/insta-logo/                    → social/insta-logo/
outreach/insta-post-images/             → social/insta-post-images/
outreach/sticker/                       → social/sticker/
outreach/trier-bier-festival-2026/       → social/trier-bier-festival-2026/
```

Current campaign references and repository workflows use the new paths.
Historical approval records, publication confirmations, and retained QA
evidence keep their original bytes. When they record an old
`outreach/` asset path, resolve it under `social/` using the mapping above.
Moving files does not change any approval or publication status.

The campaign's existing production and approval rules continue to apply. Keep
Visibility Cockpit private data and local outputs under its existing ignore
rules. Root [repository governance](../AGENTS.md) remains authoritative.

## Generated files and local archives

Delivery ZIPs are generated when needed; the unpacked production files remain
the working packages. During the 2 December 2026 cleanup, archive contents that
differed from retained working files were preserved under the ignored
[`audits/package-archive-differences/`](../audits/package-archive-differences/README.md)
archive before the ZIPs and old Cockpit build tarballs were removed.

Decoded video PNGs and generated browser screenshots can be recreated by their
existing verification/browser scripts. Keep the final media, source assets,
music licenses, approval records, test reports, contact sheets, private fixtures,
imports, and backups. Repeated staging vendor files can be copied from the
unchanged current `visibility-cockpit/vendor/`; old staging source files remain.

The [Cockpit review and normalized backup](../audits/visibility-campaign-review-2026-11-18/verification.json)
are retained under ignored `audits/`. Christmas Workflowy exports live under
`campaigns/2026-q4/exports/`. The website's root lint command excludes this
separate workspace; run Cockpit checks from `social/visibility-cockpit/`.
