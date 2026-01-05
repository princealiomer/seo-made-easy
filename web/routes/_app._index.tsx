import {
  Badge,
  Banner,
  BlockStack,
  Button,
  Card,
  InlineGrid,
  InlineStack,
  Layout,
  Link,
  Page,
  Text,
} from "@shopify/polaris";

export default function HomePage() {
  return (
    <Page title="SEO Made Easy">
      <Layout>
        {/* Welcome Banner */}
        <Layout.Section>
          <Banner tone="success">
            <p>
              <strong>Welcome to SEO Made Easy!</strong> Your all-in-one SEO
              toolkit for Shopify. Boost rankings, fix issues, and automate
              optimization tasks.
            </p>
          </Banner>
        </Layout.Section>

        {/* Quick Stats */}
        <Layout.Section>
          <InlineGrid columns={{ xs: 1, sm: 2, md: 4 }} gap="400">
            <Card>
              <BlockStack gap="200">
                <Text variant="bodyMd" as="p" tone="subdued">
                  Features Active
                </Text>
                <Text variant="heading2xl" as="p">
                  6
                </Text>
                <Badge tone="success">Ready to Use</Badge>
              </BlockStack>
            </Card>

            <Card>
              <BlockStack gap="200">
                <Text variant="bodyMd" as="p" tone="subdued">
                  SEO Health
                </Text>
                <Text variant="heading2xl" as="p">
                  --
                </Text>
                <Link url="/seo-dashboard" removeUnderline>
                  View Dashboard →
                </Link>
              </BlockStack>
            </Card>

            <Card>
              <BlockStack gap="200">
                <Text variant="bodyMd" as="p" tone="subdued">
                  404 Errors
                </Text>
                <Text variant="heading2xl" as="p">
                  --
                </Text>
                <Link url="/404-monitor" removeUnderline>
                  Monitor →
                </Link>
              </BlockStack>
            </Card>

            <Card>
              <BlockStack gap="200">
                <Text variant="bodyMd" as="p" tone="subdued">
                  IndexNow Status
                </Text>
                <Text variant="heading2xl" as="p">
                  --
                </Text>
                <Link url="/indexnow-settings" removeUnderline>
                  Configure →
                </Link>
              </BlockStack>
            </Card>
          </InlineGrid>
        </Layout.Section>

        {/* Feature Cards */}
        <Layout.Section>
          <BlockStack gap="400">
            <Text variant="headingLg" as="h2">
              🚀 Available Features
            </Text>

            <InlineGrid columns={{ xs: 1, md: 2 }} gap="400">
              {/* SEO Dashboard */}
              <Card>
                <BlockStack gap="300">
                  <InlineStack align="space-between" blockAlign="center">
                    <Text variant="headingMd" as="h3">
                      📊 SEO Health Dashboard
                    </Text>
                    <Badge tone="success">Active</Badge>
                  </InlineStack>
                  <Text variant="bodyMd" as="p">
                    Get instant insights into your store's SEO performance.
                    Track missing alt text, meta titles, and overall health
                    score.
                  </Text>
                  <InlineStack gap="200">
                    <Button url="/seo-dashboard" variant="primary">
                      Open Dashboard
                    </Button>
                  </InlineStack>
                </BlockStack>
              </Card>

              {/* 404 Monitor */}
              <Card>
                <BlockStack gap="300">
                  <InlineStack align="space-between" blockAlign="center">
                    <Text variant="headingMd" as="h3">
                      🔗 404 Monitor & Smart Redirects
                    </Text>
                    <Badge tone="success">Active</Badge>
                  </InlineStack>
                  <Text variant="bodyMd" as="p">
                    Track broken URLs and create SEO-friendly 301 redirects with
                    AI-powered suggestions based on URL similarity.
                  </Text>
                  <InlineStack gap="200">
                    <Button url="/404-monitor" variant="primary">
                      View 404s
                    </Button>
                  </InlineStack>
                </BlockStack>
              </Card>

              {/* IndexNow */}
              <Card>
                <BlockStack gap="300">
                  <InlineStack align="space-between" blockAlign="center">
                    <Text variant="headingMd" as="h3">
                      ⚡ IndexNow Instant Indexing
                    </Text>
                    <Badge tone="success">Active</Badge>
                  </InlineStack>
                  <Text variant="bodyMd" as="p">
                    Get your products indexed faster in Bing, Yandex, and
                    Seznam. Auto-submit on product create/update.
                  </Text>
                  <InlineStack gap="200">
                    <Button url="/indexnow-settings" variant="primary">
                      Configure
                    </Button>
                  </InlineStack>
                </BlockStack>
              </Card>

              {/* Image SEO */}
              <Card>
                <BlockStack gap="300">
                  <InlineStack align="space-between" blockAlign="center">
                    <Text variant="headingMd" as="h3">
                      🖼️ Image SEO Automation
                    </Text>
                    <Badge tone="success">Active</Badge>
                  </InlineStack>
                  <Text variant="bodyMd" as="p">
                    Bulk-update image alt text using templates with dynamic
                    variables like product name, color, and variant.
                  </Text>
                  <InlineStack gap="200">
                    <Button url="/image-seo" variant="primary">
                      Update Images
                    </Button>
                  </InlineStack>
                </BlockStack>
              </Card>

              {/* News Sitemap */}
              <Card>
                <BlockStack gap="300">
                  <InlineStack align="space-between" blockAlign="center">
                    <Text variant="headingMd" as="h3">
                      📰 News Sitemap for Blogs
                    </Text>
                    <Badge tone="success">Active</Badge>
                  </InlineStack>
                  <Text variant="bodyMd" as="p">
                    Google News-compliant sitemap for blog articles. Helps your
                    content appear in Google News faster.
                  </Text>
                  <InlineStack gap="200">
                    <Button url="/news-sitemap" variant="primary">
                      View Sitemap
                    </Button>
                  </InlineStack>
                </BlockStack>
              </Card>

              {/* Local SEO */}
              <Card>
                <BlockStack gap="300">
                  <InlineStack align="space-between" blockAlign="center">
                    <Text variant="headingMd" as="h3">
                      📍 Local SEO & Knowledge Graph
                    </Text>
                    <Badge tone="success">Active</Badge>
                  </InlineStack>
                  <Text variant="bodyMd" as="p">
                    Appear in Google Maps and local search with NAP data,
                    business hours, and LocalBusiness structured data.
                  </Text>
                  <InlineStack gap="200">
                    <Button url="/local-seo" variant="primary">
                      Configure
                    </Button>
                  </InlineStack>
                </BlockStack>
              </Card>

              {/* Bulk Meta Titles */}
              <Card>
                <BlockStack gap="300">
                  <InlineStack align="space-between" blockAlign="center">
                    <Text variant="headingMd" as="h3">
                      ✏️ Bulk Meta Titles
                    </Text>
                    <Badge tone="success">Active</Badge>
                  </InlineStack>
                  <Text variant="bodyMd" as="p">
                    Update meta titles for entire collections using customizable
                    templates with product variables.
                  </Text>
                  <InlineStack gap="200">
                    <Button url="/bulk-meta-titles" variant="primary">
                      Update Titles
                    </Button>
                  </InlineStack>
                </BlockStack>
              </Card>
            </InlineGrid>
          </BlockStack>
        </Layout.Section>

        {/* Schema Setup */}
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text variant="headingMd" as="h2">
                ⚙️ Advanced Schema Markup Setup
              </Text>

              <Text variant="bodyMd" as="p">
                Your store now has enhanced structured data including:
              </Text>

              <InlineGrid columns={{ xs: 1, md: 2 }} gap="300">
                <BlockStack gap="200">
                  <Text variant="bodyMd" as="p">
                    ✅ <strong>Product Schema</strong> - With reviews, videos,
                    multiple images
                  </Text>
                  <Text variant="bodyMd" as="p">
                    ✅ <strong>Breadcrumb Schema</strong> - Navigation trails
                  </Text>
                  <Text variant="bodyMd" as="p">
                    ✅ <strong>Organization Schema</strong> - Brand info & social links
                  </Text>
                </BlockStack>
                <BlockStack gap="200">
                  <Text variant="bodyMd" as="p">
                    ✅ <strong>WebSite Schema</strong> - Site search in Google
                  </Text>
                  <Text variant="bodyMd" as="p">
                    ✅ <strong>Review Detection</strong> - Judge.me, Loox,
                    Yotpo, Stamped.io
                  </Text>
                  <Text variant="bodyMd" as="p">
                    ✅ <strong>Video Schema</strong> - Product video support
                  </Text>
                </BlockStack>
              </InlineGrid>

              <Banner tone="info">
                <p>
                  <strong>Enable the Schema Extension:</strong> Go to Online
                  Store → Themes → Customize → App Embeds → Enable "SEO Schema
                  Injection"
                </p>
              </Banner>
            </BlockStack>
          </Card>
        </Layout.Section>

        {/* Getting Started */}
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text variant="headingMd" as="h2">
                🎯 Quick Start Guide
              </Text>

              <ol style={{ marginLeft: "20px", lineHeight: "1.8" }}>
                <li>
                  <strong>Enable Theme Extensions:</strong> Visit Online Store →
                  Themes → Customize → App Embeds
                  <ul style={{ marginLeft: "20px", marginTop: "8px" }}>
                    <li>✅ Enable "SEO Schema Injection"</li>
                    <li>✅ Enable "404 Error Tracker"</li>
                  </ul>
                </li>
                <li>
                  <strong>Check SEO Health:</strong> Visit the{" "}
                  <Link url="/seo-dashboard" removeUnderline>
                    SEO Dashboard
                  </Link>{" "}
                  to see your current score
                </li>
                <li>
                  <strong>Fix Image Alt Text:</strong> Use{" "}
                  <Link url="/image-seo" removeUnderline>
                    Image SEO
                  </Link>{" "}
                  to bulk-update missing alt text
                </li>
                <li>
                  <strong>Setup IndexNow:</strong> Configure{" "}
                  <Link url="/indexnow-settings" removeUnderline>
                    IndexNow
                  </Link>{" "}
                  for instant search engine indexing
                </li>
                <li>
                  <strong>Monitor 404s:</strong> Check{" "}
                  <Link url="/404-monitor" removeUnderline>
                    404 Monitor
                  </Link>{" "}
                  for broken links and create redirects
                </li>
              </ol>
            </BlockStack>
          </Card>
        </Layout.Section>

        {/* Resources */}
        <Layout.Section>
          <Card>
            <BlockStack gap="300">
              <Text variant="headingMd" as="h2">
                📚 SEO Resources
              </Text>

              <InlineStack gap="400" wrap>
                <Link
                  url="https://search.google.com/test/rich-results"
                  target="_blank"
                  removeUnderline
                >
                  Google Rich Results Test
                </Link>
                <Link
                  url="https://search.google.com/search-console"
                  target="_blank"
                  removeUnderline
                >
                  Google Search Console
                </Link>
                <Link
                  url="https://validator.schema.org"
                  target="_blank"
                  removeUnderline
                >
                  Schema Validator
                </Link>
                <Link
                  url="https://publishercenter.google.com"
                  target="_blank"
                  removeUnderline
                >
                  Google News Publisher Center
                </Link>
              </InlineStack>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
