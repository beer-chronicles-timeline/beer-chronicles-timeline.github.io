# Quality control — December 6, 2026

**Technical QA: PASS, 14 checks.** See `qa/results.json` and the retained decoder, frame-hash, text-bound and audio logs. Finished assets are production candidates awaiting exact owner approval.

| Check actually performed | Result |
|---|---|
| Full decode of scored master, silent master and preview | All three pass; each contains **828 picture frames / 27.6 s**. |
| Main exports | **1080 × 1920, H.264 High, yuv420p, 30 fps**, BT.709 tags, streaming faststart. sRGB artwork is explicitly color-converted to BT.709 for video. |
| Scored export audio | AAC stereo, **48 kHz**, encoded at 256 kb/s. Final measured **−16.52 LUFS integrated, −1.41 dBTP**; no clipping indicated. |
| Scored versus silent picture | All **828 decoded frame hashes match**. |
| Cover and single Story | RGB PNG, **1080 × 1920**, embedded sRGB. Exactly one Story publication asset. |
| Text bounds and stable brand treatment | **197 recorded text-position combinations** inside x80–940, y260–1560. Core headline/hook/CTA/brewery type ≥66 px; brand and website remain fixed. |
| Story Link sticker area | Clear reserved box x180–900, y1320–1450. A native sticker must be added manually. |
| Copy | Instagram caption **1,625 characters**, three hashtags, photo/music credits included. Separate Bluesky adaptation **289 codepoints**, one hashtag and direct storyline URL. |
| Research and rights | Six selected BC entry identities/canonical URLs verified; five selected photo originals match provenance hashes; item-specific reuse evidence and the current composer CC BY 4.0 declaration retained. |
| Scope preservation | **3,049 existing protected files unchanged**, including earlier production packages, campaign files, website source, skills, approved image archive and Visibility Cockpit files. |

## Visual inspection actually performed

Viewed the original source-photo thumbnails, full-size graphic proof, 360 × 640 phone-size cover/Story proofs and the scene contact sheet. Then visually inspected **32 frames extracted from the actual encoded scored master**: the opening; both sides of the 1.2-second hook image cut; both sides of every scene transition; scene holds; and the final frame. The three encoded contact sheets are `qa/encoded-cuts-1.png` through `-3.png`.

Observed: legible hook on frame zero; fixed aligned branding and website; accurate brewery spellings including Põhjala; unambiguous date strips on later documentary photos; no clipped headline, date, city label or CTA at the inspected transitions; clear Story sticker reserve. Cover center-crop proofs are retained; the core title is preserved. The centered square proof trims the peripheral top brand/footer, so inspect the platform's chosen cover crop manually rather than assuming every crop is identical.

Reading holds range from 2.4 to 3.6 seconds. Related Mikkeller and Omnipollo beats continue the same thought across adjacent scenes. Every major cut and the internal hook image cut is on the planned 0.6-second edit grid for the 100 BPM soundtrack. Date entries, moving image crops, the recipe/partner diagram, the joining beer/letterform graphic, and the map connections provide actual motion.

## Actual limitation and final manual review

The computer-use browser host was unavailable. Opening QuickTime Player for continuous playback was **not approved**, and no alternative application was opened to bypass that decision. Therefore **a complete real-time phone-size watch and subjective listening review were not performed**. Encoded-frame inspection, full decoding and loudness measurements do not establish that review. The score is a cleared instrumental previously used in the production workflow; no new subjective listening result is claimed.

Before public use, open `review.html`, play the full 27.6-second export once muted and once with the soundtrack, and approve the exact video/cover/Story/caption. Check the musical feel, reading pace and final fade. Use `reel.mp4` with the supplied public credits. For the one Story, add the native Link sticker with the exact URL in `story-teaser.md`. The destination of the account's existing bio link and Instagram's live crop/UI were not changed or tested.

## Standards confirmation

The package follows the existing **Historical / Heritage** family, charcoal/amber/cream identity, Georgia/Arial typography, recognizable Beer Chronicles mug/name and website treatment, no-voice-over rule, safe margins, source/rights documentation, separate final-approval gate and local Pillow/FFmpeg export workflow. Historical selection was explicitly approved in the conversation. **Technical, source, rights and inspected-frame checks pass; continuous audiovisual review and final owner approval remain outstanding.**

No upload, provider schedule, publication, Cockpit publication marking, backend query/mutation, website edit, Git staging, commit, push or deployment occurred.
