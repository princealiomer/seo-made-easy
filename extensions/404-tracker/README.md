# 404 Error Tracker - Theme App Extension

## Overview
This Theme App Extension tracks 404 errors on your Shopify storefront without modifying theme files.

## How It Works

1. **Client-Side Tracking**: When a visitor hits a 404 page, a JavaScript snippet captures:
   - Requested URL (broken link)
   - Referrer (where they came from)
   - User agent (browser info)
   - Shop domain

2. **Data Logging**: The data is sent to SEO Made Easy's API endpoint (`/api/404-tracker`)

3. **Deduplication**: If the same URL error already exists, the hit count is incremented

4. **Dashboard**: View all 404 errors in the app's 404 Monitor page with smart redirect suggestions

## Installation

1. Go to **Online Store → Themes → Customize**
2. Click **"App embeds"** in the left sidebar
3. Find and **Enable "404 Error Tracker"**
4. **Save** the theme

## Features

✅ **Non-Intrusive**: Only runs on 404 pages  
✅ **Privacy-Friendly**: Doesn't track personal data  
✅ **Lightweight**: Minimal performance impact  
✅ **CORS-Enabled**: Secure cross-origin requests  
✅ **Error-Safe**: Fails silently without disrupting UX

## Data Collected

- **URL**: The broken link path
- **Referrer**: Source of the traffic (if available)
- **User Agent**: Browser/device information
- **Shop Domain**: Your store's domain

## Privacy Note

This extension tracks broken URLs only, not user behavior or personal information. All data is stored securely in your SEO Made Easy app.

## Troubleshooting

**404s not appearing in the dashboard?**
- Verify the extension is enabled in Theme Editor → App Embeds
- Check browser console for JavaScript errors
- Ensure your theme has a `404.liquid` template

**Getting CORS errors?**
- This is normal - the app's API endpoint handles CORS automatically
- If issues persist, check that the script is loading from the correct domain
