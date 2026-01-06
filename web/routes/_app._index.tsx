import { useFindMany } from "@gadgetinc/react";
import {
  Badge,
  Banner,
  BlockStack,
  Box,
  Button,
  Card,
  DataTable,
  InlineGrid,
  InlineStack,
  Layout,
  Link,
  Page,
  ProgressBar,
  Text,
} from "@shopify/polaris";
import { useEffect, useState } from "react";
import { api } from "../api";
import { OnboardingFlow } from "../components/OnboardingFlow";

interface ProductWithMissingAlt {
  productId: string;
  title: string;
  handle: string;
  status: string;
  productUrl: string;
  storefrontUrl: string;
  totalImages: number;
  missingAltCount: number;
  altTextCompletionPercent: number;
  imagesWithoutAlt: Array<{ imageId: string; url: string }>;
}

interface MissingAltData {
  productsWithMissingAlt: ProductWithMissingAlt[];
  summary: {
    totalProductsScanned: number;
    totalImagesScanned: number;
    productsWithIssues: number;
    totalMissingAltImages: number;
  };
}

export default function HomePage() {
  const [missingAltData, setMissingAltData] = useState<MissingAltData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch products data for health score
  const [{ data: products, fetching: fetchingProducts }] = useFindMany(
    api.shopifyProduct,
    {
      select: {
        id: true,
        title: true,
        handle: true,
        seo: true,
      },
      first: 250,
    }
  );

  // Fetch missing alt text data
  const fetchMissingAltData = async () => {
    try {
      setLoading(true);
      const result = await api.fetchProductsWithMissingAltText();
      setMissingAltData(result.data);
      setError(null);
    } catch (err: any) {
      console.error("Error fetching missing alt data:", err);
      setError(err.message || "Failed to fetch SEO data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMissingAltData();
  }, []);

  // Calculate SEO Health Score
  const calculateHealthScore = (): number => {
    if (!products || products.length === 0 || !missingAltData) return 0;

    const totalProducts = products.length;

    // Alt text completion (30% weight)
    const totalScanned =
      missingAltData.summary.totalProductsScanned || totalProducts;
    const productsWithCompleteAlt =
      totalScanned - missingAltData.summary.productsWithIssues;
    const altTextScore =
      (Math.max(0, productsWithCompleteAlt) / (totalScanned || 1)) * 30;

    // Meta title completion (25% weight)
    const productsWithMetaTitle = products.filter((p) => {
      const seo = p.seo as { title?: string; description?: string } | null;
      return seo?.title && seo.title.trim() !== "";
    }).length;
    const metaTitleScore = (productsWithMetaTitle / totalProducts) * 25;

    // Meta description completion (25% weight)
    const productsWithMetaDesc = products.filter((p) => {
      const seo = p.seo as { title?: string; description?: string } | null;
      return seo?.description && seo.description.trim() !== "";
    }).length;
    const metaDescScore = (productsWithMetaDesc / totalProducts) * 25;

    // Structured data (20% weight) - placeholder for now
    const structuredDataScore = 0; // Will be calculated when Theme Extension is active

    return Math.round(
      altTextScore + metaTitleScore + metaDescScore + structuredDataScore
    );
  };

  const healthScore = calculateHealthScore();

  // Prepare data table rows
  const tableRows =
    missingAltData?.productsWithMissingAlt.slice(0, 5).map((product) => [
      <Link
        url={product.productUrl}
        target="_blank"
        removeUnderline
        key={product.productId}
      >
        {product.title}
      </Link>,
      <InlineStack gap="200" key={`badges-${product.productId}`}>
        <Badge tone="critical">{`No Alt Text (${product.missingAltCount})`}</Badge>
      </InlineStack>,
      <ProgressBar
        progress={product.altTextCompletionPercent}
        size="small"
        tone={
          (product.altTextCompletionPercent >= 80
            ? "success"
            : product.altTextCompletionPercent >= 50
            ? "primary"
            : "critical") as "success" | "primary" | "critical"
        }
        key={`progress-${product.productId}`}
      />,
      <Button
        size="slim"
        url={product.productUrl}
        target="_blank"
        key={`btn-${product.productId}`}
      >
        Fix Now
      </Button>,
    ]) || [];

  return (
    <Page title="SEO Made Easy" primaryAction={{
        content: "Refresh Data",
        onAction: fetchMissingAltData,
        loading: loading || fetchingProducts,
    }}>
      <Layout>
        {/* Onboarding Flow */}
        <Layout.Section>
          <OnboardingFlow />
        </Layout.Section>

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

        {error && (
            <Layout.Section>
                <Banner tone="critical" title="Error loading SEO data">
                    <p>{error}</p>
                </Banner>
            </Layout.Section>
        )}

        {/* Quick Stats - Populated with Real Data */}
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
                  SEO Health Score
                </Text>
                <Text variant="heading2xl" as="p">
                  {loading ? "--" : `${healthScore}/100`}
                </Text>
                <ProgressBar
                    progress={healthScore}
                    size="small"
                    tone={
                        (healthScore >= 80
                            ? "success"
                            : healthScore >= 50
                                ? "primary"
                                : "critical") as "success" | "primary" | "critical"
                    }
                />
              </BlockStack>
            </Card>

            <Card>
              <BlockStack gap="200">
                <Text variant="bodyMd" as="p" tone="subdued">
                  Missing Alt Text
                </Text>
                <Text variant="heading2xl" as="p">
                   {loading ? "--" : missingAltData?.summary.totalMissingAltImages || 0}
                </Text>
                <Link url="/image-seo" removeUnderline>
                  Fix Issues →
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

        {/* Products Needing Attention Table */}
        {missingAltData && missingAltData.productsWithMissingAlt.length > 0 && (
            <Layout.Section>
                <Card padding="0">
                    <Box padding="400" paddingBlockEnd="0">
                        <Text variant="headingLg" as="h2">
                            Top SEO Issues
                        </Text>
                        <Text variant="bodyMd" as="p" tone="subdued">
                            Products requiring immediate attention.
                        </Text>
                    </Box>
                    <DataTable
                        columnContentTypes={["text", "text", "text", "text"]}
                        headings={[
                            "Product",
                            "Issues",
                            "Alt Text Completion",
                            "Action",
                        ]}
                        rows={tableRows}
                    />
                     <Box padding="400" borderBlockStartWidth="025" borderColor="border">
                        <InlineStack align="center">
                            <Button url="/image-seo" variant="plain">View all issues</Button>
                        </InlineStack>
                     </Box>
                </Card>
            </Layout.Section>
        )}

        {/* Feature Cards */}
        <Layout.Section>
          <BlockStack gap="400">
            <Text variant="headingLg" as="h2">
              🚀 Available Features
            </Text>

            <InlineGrid columns={{ xs: 1, md: 2 }} gap="400">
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
                  <strong>Check Summary:</strong> Review the top issues above to see your current score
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
