import { Link } from "react-router";
import { NavMenu as AppBridgeNavMenu } from "@shopify/app-bridge-react";

export function NavMenu() {
  return (
    <AppBridgeNavMenu>
      <Link to="/" rel="home">
        Home
      </Link>

      <Link to="/404-monitor">
        404 Monitor
      </Link>
      <Link to="/indexnow-settings">
        IndexNow
      </Link>
      <Link to="/image-seo">
        Image SEO
      </Link>
      <Link to="/news-sitemap">
        News Sitemap
      </Link>
      <Link to="/local-seo">
        Local SEO
      </Link>
      <Link to="/allowed-tags">
        Keyword Manager
      </Link>
      <Link to="/bulk-meta-titles">
        Bulk Meta Titles
      </Link>
      <Link to="/reset-onboarding">
        Setup Guide
      </Link>
    </AppBridgeNavMenu>
  );
}
