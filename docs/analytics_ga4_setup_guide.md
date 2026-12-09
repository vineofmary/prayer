# Mount of Mercy — Clean Firebase Analytics (GA4) Dashboard & Sharing Guide

This guide explains how Mount of Mercy's upgraded, bot-filtered telemetry works and gives you a **2-minute checklist** to configure clean, accurate reports in Google Analytics 4 (`G-2B968Y7B26` / Firebase Analytics).

---

## 1. Why the Old Numbers Looked Inflated (and What Changed)

Previously, `firebase.analytics()` ran immediately on every page load across all origins, with zero custom events. As a result:
- Every **AI scraper, search crawler, WhatsApp/Telegram link previewer, headless monitor, and staging/localhost dev load** counted as a new "Active User" (which is why you saw `12,338` active users vs only `338` engaged sessions).
- **Puerto Rico** did not appear on a **"Users by Region"** card because Google Analytics classifies Puerto Rico as its own **Country** (separate from US states).

With [`analytics_service.js`](../app/src/main/assets/js/analytics_service.js) now live:
1. **Strict production host allowlist:** Only `https://mountofmercy.app`, `https://www.mountofmercy.app`, and the Android app WebView (`https://appassets.androidplatform.net`) can initialize Analytics. `localhost`, `127.0.0.1`, `*.web.app`, and `*.firebaseapp.com` staging links are automatically blocked.
2. **Bot, crawler, AI scraper & headless filtering:** Blocks `Googlebot`, `GPTBot`, `ClaudeBot`, `PerplexityBot`, `WhatsApp`, `facebookexternalhit`, `HeadlessChrome`, `navigator.webdriver`, and `0x0` hidden viewports.
3. **Deferred Human Verification:** `firebase.analytics()` does **not** even initialize until a visitor either performs a real interaction (`pointerdown`, `touchstart`, `keydown`, `wheel`) **or** keeps the page visibly open in the foreground for **4 seconds**. Stealth 0–2s scrapers are excluded before they can inflate Active Users.
4. **Zero PII:** Never logs custom servant/bishop names, raw search queries, or audio.

---

## 2. Exclude Your Own Devices (1 Click per Browser)

On your personal laptop, phone, and test devices, open this URL once:

```text
https://mountofmercy.app/?notrack=1
```

You will see a brief toast: **"Analytics disabled on this device."** The `?notrack=1` parameter is automatically removed from the address bar so you won't accidentally share it, and the opt-out stays saved in `localStorage`.

To turn tracking back on later on a device:

```text
https://mountofmercy.app/?notrack=0
```

---

## 3. Register Custom Dimensions in GA4 (One-Time, ~2 Minutes)

In **Google Analytics → Admin (gear icon) → Data display → Custom definitions → Create custom dimension**, register these dimensions so you can slice reports by language, section, theme, platform, and discovery source:

### User-Scoped Custom Dimensions (`Scope: User`)
| Dimension Name | User Property | What It Shows |
| :--- | :--- | :--- |
| **App Platform** | `app_platform` | `web_browser` vs `pwa_installed` vs `android_app` |
| **Active Languages** | `active_languages` | Compact active languages (e.g. `en,gez`, `am,en,gez`, `en,es_pr,gez`, `en,ti`) |
| **App Theme** | `app_theme` | Palette & mode (e.g. `traditional_light`, `ethiopia_dark`, `eritrea_light`) |
| **Browser Language** | `browser_lang` | Visitor's device locale (e.g. `es-pr`, `am-et`, `en-us`) |

### Event-Scoped Custom Dimensions (`Scope: Event`)
| Dimension Name | Event Parameter | What It Shows |
| :--- | :--- | :--- |
| **Entry Type** | `entry_type` | `direct_home`, `short_link`, `shared_state_link`, `seo_deep_link`, `campaign_link`, `learn_route` |
| **Referrer Domain** | `referrer_domain` | Clean external source domain (`google.com`, `t.co`, `youtube.com`, or `direct`) |
| **Deep Link Slug** | `deep_link_slug` | SEO landing path (e.g. `/our-father`, `/psalm-90`, `/anaphora-of-the-apostles`) |
| **Tab Name** | `tab_name` | Primary tab switched to (`pray`, `liturgy`, `learn`, `targuma`, `search`) |
| **Section Name** | `section_name` | Normalized prayer/liturgy section expanded (e.g. `Matins — Morning Prayer`, `Psalm Verse/Chapter`) |
| **Milestone Label** | `milestone_label` | Visible foreground prayer duration milestone (`1m`, `5m`, `15m`, `30m`, `60m`) |
| **Share Method** | `share_method` | `short_link`, `share_scriptures`, `copy_prayer`, `copy_psalm` |
| **Anaphora Key** | `anaphora_key` | Selected Anaphora (`apostles`, `mary`, `john_chrysostom`, etc.) |
| **Class Tier** | `class_tier` | Sunday School class tier (`st_kirkos` Hitsanat, `st_arsema`, `st_john`) |

*(Wait 24–48 hours after deployment for GA4 to populate newly registered custom dimensions.)*

---

## 4. Recommended Clean GA4 Dashboard Cards

In **GA4 → Reports → Reports snapshot** (or **Explore → Free form**), replace the noisy raw Active Users cards with:

1. **Real Human Visitors (Verified)**
   - Event: `verified_human_visit`
   - Metric: `Total users` & `Event count`
   - Breakdown: **Country** (so **Puerto Rico**, **Ethiopia**, **United States**, **Eritrea**, **Australia**, **Canada**, etc. all appear clearly!) and **City**.
2. **Real Prayer Depth (Foreground Duration)**
   - Event: `prayer_engagement_milestone`
   - Breakdown: `Milestone Label` (`1m`, `5m`, `15m`, `30m`, `60m`) + `Tab Name` (`pray` vs `liturgy`).
   - *Tip:* Counting users who reach `5m` or `15m` is the single truest metric of real worship usage.
3. **How People Discover Mount of Mercy**
   - Event: `verified_human_visit` (or `discovery_entry`)
   - Breakdown: `Entry Type` + `Referrer Domain` + `Session source / medium` + `Deep Link Slug`.
4. **Languages & Themes Used**
   - User property breakdowns: `Active Languages` (highlights Spanish/PR, Tigrinya, Amharic, Ge'ez, English combinations) and `App Theme` (highlights Traditional, Ethiopia, Eritrea, etc.).
5. **Feature Adoption**
   - Events: `tab_switch`, `section_expand`, `slides_mode_enter`, `anaphora_selected`, `prayer_shared`, `targuma_session_start`, `learn_activity_used`, `search_used`.

---

## 5. Parish & Mission Sharing Links (Optional UTM Tags)

Whenever you share Mount of Mercy with a parish, mission, or family group, appending clean UTM tags lets GA4 show exact adoption & returning worshippers from that community (automatically captured in both standard GA4 Acquisition reports and `verified_human_visit`):

- **Puerto Rico EOTC Mission:**
  `https://mountofmercy.app/?utm_source=puerto_rico_mission&utm_medium=whatsapp&utm_campaign=parish_share`
- **Ethiopia Family & Parishes:**
  `https://mountofmercy.app/?utm_source=ethiopia_parishes&utm_medium=telegram&utm_campaign=family_share`
- **Oakland DMKM Parish / QR Code:**
  `https://mountofmercy.app/?utm_source=oakland_dmkm&utm_medium=qr_code&utm_campaign=sunday_liturgy`
