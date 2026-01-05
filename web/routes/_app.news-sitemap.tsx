import {
    Banner,
    BlockStack,
    Button,
    Card,
    DataTable,
    InlineStack,
    Layout,
    Link,
    Page,
    Text,
} from "@shopify/polaris";
import { useState, useEffect } from "react";
import { api } from "../api";

export default function NewsSitemap() {
    const [articles, setArticles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [sitemapUrl, setSitemapUrl] = useState("");

    useEffect(() => {
        // Get current shop domain for sitemap URL
        // In production, this would come from the authenticated session
        const domain = window.location.hostname;
        setSitemapUrl(`https://${domain}/sitemap-news.xml`);

        // Fetch recent articles count (placeholder - would need actual API)
        setLoading(false);
        // TODO: Implement article fetching when backend action is available
    }, []);

    const articleRows = articles.map((article) => [
        article.title,
        new Date(article.publishedAt).toLocaleDateString(),
        article.tags?.join(", ") || "-",
        article.status,
    ]);

    return (
        <Page
            title="News Sitemap for Blogs"
            subtitle="Get your blog articles indexed faster in Google News"
            backAction={{ content: "Dashboard", url: "/seo-dashboard" }}
        >
            <Layout>
                {/* Info Banner */}
                <Layout.Section>
                    <Banner tone="info">
                        <p>
                            A <strong>News Sitemap</strong> helps Google discover and index
                            your blog content for Google News. Only articles published in the
                            last 2 days are included.
                        </p>
                    </Banner>
                </Layout.Section>

                {/* Sitemap URL */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Your News Sitemap URL
                            </Text>

                            <div
                                style={{
                                    padding: "12px",
                                    backgroundColor: "#f6f6f7",
                                    borderRadius: "8px",
                                    fontFamily: "monospace",
                                }}
                            >
                                {sitemapUrl}
                            </div>

                            <InlineStack gap="300">
                                <Button url={sitemapUrl} target="_blank">
                                    View Sitemap
                                </Button>
                                <Button
                                    onClick={() => navigator.clipboard.writeText(sitemapUrl)}
                                    variant="plain"
                                >
                                    Copy URL
                                </Button>
                            </InlineStack>
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Google News Setup */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Submit to Google News
                            </Text>

                            <Text variant="bodyMd" as="p">
                                Follow these steps to submit your news sitemap to Google:
                            </Text>

                            <ol style={{ marginLeft: "20px" }}>
                                <li>
                                    <strong>Join Google News Publisher Center</strong>
                                    <br />
                                    <Link
                                        url="https://publishercenter.google.com"
                                        target="_blank"
                                        removeUnderline
                                    >
                                        Visit Publisher Center →
                                    </Link>
                                </li>
                                <li>
                                    <strong>Add your publication</strong>
                                    <br />
                                    Enter your store's details and verify ownership
                                </li>
                                <li>
                                    <strong>Submit your sitemap</strong>
                                    <br />
                                    Paste the sitemap URL above in the Publisher Center
                                </li>
                                <li>
                                    <strong>Wait for review</strong>
                                    <br />
                                    Google will review your content (typically 2-4 weeks)
                                </li>
                            </ol>

                            <Button
                                url="https://publishercenter.google.com"
                                target="_blank"
                                variant="primary"
                            >
                                Open Google News Publisher Center
                            </Button>
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Requirements Checklist */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Google News Requirements
                            </Text>

                            <Banner tone="warning">
                                <Text variant="bodyMd" as="p">
                                    <strong>Important:</strong> Not all stores qualify for Google
                                    News. Your content must meet these criteria:
                                </Text>
                            </Banner>

                            <BlockStack gap="200">
                                <Text variant="bodyMd" as="p">
                                    ✅ <strong>Original news content</strong> - Must be your own
                                    reporting
                                </Text>
                                <Text variant="bodyMd" as="p">
                                    ✅ <strong>Timely</strong> - Published within last 2 days
                                </Text>
                                <Text variant="bodyMd" as="p">
                                    ✅ <strong>Clear authorship</strong> - Author names on all
                                    articles
                                </Text>
                                <Text variant="bodyMd" as="p">
                                    ✅ <strong>Editorial standards</strong> - Professional quality
                                </Text>
                                <Text variant="bodyMd" as="p">
                                    ✅ <strong>Regular publishing</strong> - At least 3 articles
                                    per week
                                </Text>
                                <Text variant="bodyMd" as="p">
                                    ✅ <strong>Transparency</strong> - About page, contact info
                                </Text>
                            </BlockStack>
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Best Practices */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="300">
                            <Text variant="headingMd" as="h2">
                                📝 Best Practices
                            </Text>

                            <ul style={{ marginLeft: "20px" }}>
                                <li>
                                    <strong>Publish consistently:</strong> Aim for at least 3
                                    articles per week
                                </li>
                                <li>
                                    <strong>Use descriptive titles:</strong> Clear, specific
                                    headlines
                                </li>
                                <li>
                                    <strong>Add relevant tags:</strong> These become keywords in
                                    the sitemap
                                </li>
                                <li>
                                    <strong>Set author names:</strong> Required for Google News
                                </li>
                                <li>
                                    <strong>Publish timely content:</strong> News should be recent
                                    and relevant
                                </li>
                                <li>
                                    <strong>Update your sitemap:</strong> Google crawls it daily
                                </li>
                            </ul>
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Resources */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="300">
                            <Text variant="headingMd" as="h2">
                                📚 Resources
                            </Text>

                            <InlineStack gap="400" wrap>
                                <Link
                                    url="https://support.google.com/news/publisher-center"
                                    target="_blank"
                                    removeUnderline
                                >
                                    Publisher Center Help
                                </Link>
                                <Link
                                    url="https://developers.google.com/search/docs/crawling-indexing/sitemaps/news-sitemap"
                                    target="_blank"
                                    removeUnderline
                                >
                                    News Sitemap Documentation
                                </Link>
                                <Link
                                    url="https://search.google.com/search-console"
                                    target="_blank"
                                    removeUnderline
                                >
                                    Google Search Console
                                </Link>
                            </InlineStack>
                        </BlockStack>
                    </Card>
                </Layout.Section>
            </Layout>
        </Page>
    );
}
