# AI Prompt Index for Chrome

AI Prompt Index is an independent Manifest V3 extension. Each guided workflow helps a user finish a task inside their existing AI conversation. It has its own package, settings, and storage. The website and the extension share the published prompt catalog.

## How it works

Select **Try the example** to start with a short article about balcony gardening. Copy the outline prompt into a chat. After the reply, select **Next: Draft**, then repeat for **Review**. Paste that final prompt into the same chat and check the suggested edits. **Start my own post** clears the example and opens a blank brief.

Dismiss the example to browse directly. Reopen it from **Help** in the library at any time. The panel hides the replay button while editing a prompt or using the Pro workspace so the example cannot replace work in progress.

1. Open the side panel using the toolbar icon. A supported site gets an optional tool filter. Search works across titles, tags, categories, tools and workflow titles.
2. Pick a template or open Workflows. Star any prompt to find it in Saved. Free stars are local. After connecting Pro, the Saved view uses account favorites. Import local favorites explicitly to merge them.
3. Enter the details once. The preview counts missing fields, leaves examples intact and distinguishes copying a template from copying the filled prompt.
4. Paste the prompt in your preferred chat. Wait for the reply and use the next step in the same conversation. The panel never sends a message or reads a reply.
5. Check the result before using it. Return to the library to clear draft inputs.

| Task | Steps | User benefit |
| --- | --- | --- |
| Write a blog post | Outline → Draft → Review | Reuse the audience, topic and word count, then identify unsupported claims. |
| Follow up after a meeting | Summarize → Verify → Email | Check owners and deadlines against the notes before sharing commitments. |
| Study for a quiz | Cards → Quiz → Review | Practice recall and revisit mistakes using the original source material. |

## Pro workspace

The website’s Pro page handles sign-in, monthly checkout, subscription management and device pairing. The public library works offline. Pro requires internet access and a verified personal subscription.

1. Select **Get connection code** on the website. Open **Pro** in the extension, paste the code, and select **Connect this device**. Each code lasts five minutes and works once. Generating another code replaces the unused one.
2. Use **+ Profile** to save reusable values. For example, use the field name `AUDIENCE` and value `Independent designers`. When a template has that field, select a profile, review the matches, and choose **Fill empty fields**. The panel preserves anything already typed.
3. Use **+ Prompt** for private templates or **+ Workflow** for two to twelve named steps. Reuse bracketed uppercase field names such as `[TOPIC]` in any step. Choose **Use** to run the template. Form answers are temporary. Only the saved definitions sync.
4. Select **Edit** and **Version history** to inspect previous content. Restoring creates a new version. Each item retains up to 20 previous versions. Delete removes the item and its history. A workspace holds 100 items, each up to 12 KB.
5. Changes save to Convex. The panel refreshes on opening Pro and on returning focus after 30 seconds outside the editor. Select **Sync now** for an immediate refresh. A conflicting update is rejected so that another device’s edit is preserved.
6. **Disconnect** signs out the device. **Disconnect all devices** on the account page revokes all outstanding sessions and codes. A connection expires after 30 days. Revocation blocks the next server request. Previously displayed data can remain visible until the panel syncs or closes.

## Billing and deployment

Checkout is disabled by default. The site uses the existing Clerk application and Clerk's [personal checkout](https://clerk.com/docs/react/reference/components/billing/checkout-button). Convex checks the [user subscription](https://clerk.com/docs/reference/backend/billing/get-user-billing-subscription) for the exact plan on pairing and every workspace request. A successful browser callback alone cannot unlock Pro. A canceled item retains access until its paid period ends. Expired, incomplete, past-due and unrelated plans are denied.

1. In a Clerk development instance, enable Billing for individual users, configure the Convex JWT template with audience `convex`, and create the dedicated AI Prompt Index Pro plan at $4.99 USD monthly. Keep the published price and checkout price aligned.
2. Configure the matching Convex deployment with `CLERK_JWT_ISSUER_DOMAIN`, `CLERK_SECRET_KEY` and the Clerk plan ID in `PROMPT_PRO_PLAN_ID`. Store credentials only in the deployment environment. Deploy the schema, actions, and HTTP router together.
3. Configure the site with `PUBLIC_CLERK_PUBLISHABLE_KEY`, `PUBLIC_CONVEX_URL`, and `PUBLIC_PROMPT_PRO_ENABLED=true` for that environment. Production uses `quick-wolf-789.convex.cloud` for the website and `quick-wolf-789.convex.site` for the extension. The panel’s single allowed host in the manifest must match that deployment’s HTTP actions domain. Verify the target with `npx convex dashboard --no-open --prod` from a configured project. A local website URL may point to development. Use a separate staging build for test accounts. Never mix test and production keys.
4. Before enabling production checkout, complete a provider test checkout, connect two devices, edit and restore an item, cancel the subscription, and check access after the paid period. Check that the account page can still revoke devices. Repeat the configuration with the production IDs only for the authorized release.

### Competitive references

- [Prompt Manager](https://chromewebstore.google.com/detail/prompt-manager-ai-prompt/laeddmdhioepajnmiidpalldoogmbonh) offers free local templates and variables. Users can reasonably expect these basics for free.
- [PromptFolder](https://promptfolder.com/learn/chrome-extension/) uses slash commands for fast recall. Test keyboard access to saved workflows before adding site-specific integrations.
- [AIPRM](https://www.aiprm.com/en-gb/tutorials/get-the-basics/about-plans-and-pricing/) offers custom profiles and tiered limits. A profile alone is a weak differentiator. Carry a brief through a task and include a final review tied to that brief.
- [Text Blaze](https://blaze.today/plans/) lists Pro at $3.49 monthly or $2.99 per month billed annually with forms and dynamic rules. Test willingness to pay for reusable workflows before committing to a price.

### Validation before charging

Run a small usability study with writers, students and meeting organizers. Observe whether they can find a task, customize it, finish a second step and catch a deliberately introduced error using the review step. Compare time to a usable result with the standalone website. Ask participants a week later what they reused and which details they had to re-enter. Prioritize profiles if repeated setup is the strongest source of friction. Keep prompt text and chat contents out of analytics.

## Build and test

Run from the project root with the project dependencies installed.

```sh
npm run build:extension
npx playwright install chromium
npm run test:extension
```

The build reads the website's generated public catalog, checks the workflow fields and packages an explicit list of files. Rebuild and release a new version for catalog changes. The suite loads the ZIP contents into an isolated Chromium profile, opens a real side panel and checks the built website preview. It builds an isolated checkout site, simulates Clerk identity and billing responses, and runs the application’s Convex functions in convex-test. The two-profile test uses the resulting website codes in separate Chromium profiles. No real email, charge or production data is involved. These tests do not verify a live billing provider.

For a local Chrome test, open `chrome://extensions`, turn on Developer mode, choose **Load unpacked**, and select `output/ai-prompt-index`. Pin AI Prompt Index. Click the toolbar icon on a supported HTTPS site and verify the matching tool suggestion. Repeat on an unrelated site to confirm the suggestion clears. Check a workflow in the same chat without sending any confidential information.

## Store listing answers

Version 1.2.3 updates one catalog title from 1.2.2. Permissions and data handling are unchanged. Checked against version 1.2.2 and [Google's user data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq) on December 30, 2026 PT. The account owner certifies these in the developer dashboard, so they are recommendations.

| Data type | Answer | Reason |
| --- | --- | --- |
| Personally identifiable information | Yes | Pro profiles and private prompts can hold a name or contact details, and they sync to Convex. |
| Authentication information | Yes | Pro stores a device credential and sends it with each request. |
| Web history | Yes | Clicking the toolbar icon reads the open site's hostname to suggest a tool. Google counts domains as browsing activity and asks for disclosure even when the check stays on the device. |
| Website content | No | There are no content scripts, and `activeTab` is used only for the hostname. The panel never reads a page or chat. |

The listing currently has “Website content” selected and not “Web history”. The publisher name, now “slight edge ai”, is set once for the whole developer account, so it also shows on any other extension there. Google requires a physical address because the extension offers a paid subscription, and shows it publicly.

## Permissions and release

- `sidePanel` displays the library. `activeTab` checks only the hostname when the user invokes the toolbar action. The matched tool name is held in session storage per window. No page content or URL is saved.
- `storage` keeps starred template identifiers and whether you started or dismissed the example in the local Chrome profile. Form entries live in panel memory. Copy uses the user's button click. The public catalog is bundled. The extension has no external analytics, content scripts or AI API keys. Pro sends authenticated requests only to the specified Convex HTTP origin and stores a device credential locally. The server stores a digest of the device credential.
- Upload `output/ai-prompt-index.zip` to the standalone AI Prompt Index listing `fllepjkecegcojnodiinfckancijblmp`. Verify the hosted privacy notice and support pages before submitting. Never upload to the existing AI Tool Index listing.
- Set `PUBLIC_PROMPT_EXTENSION_ID` to that listing ID. With the ID set, install links are part of the built HTML and work without JavaScript. The website also checks `/api/extension-status/`. If the store confirms the listing is gone, the page replaces the links with "Store link unavailable". A check that times out or fails returns 503, is not cached and leaves the links in place. Pro checkout opens only after a positive check. Vercel caches a completed check for ten minutes. If the listing is unpublished, remove the ID and rebuild, because visitors without JavaScript would still see the link. Existing subscribers can still manage their account. The ID and store title are also fixed in `src/lib/extension.ts` and `api/extension-status.js`, so if either changes, update both files and the tests together. Increment the version in the manifest for each subsequent upload.
