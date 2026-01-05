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

export default function SeoDashboard() {
    const [missingAltData, setMissingAltData] = useState<MissingAltData | null>(
        null
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch products data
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
        const productsWithCompleteAlt = totalProducts - missingAltData.summary.productsWithIssues;
        const altTextScore = (productsWithCompleteAlt / totalProducts) * 30;

        // Meta title completion (25% weight)
        const productsWithMetaTitle = products.filter(
            (p) => {
                const seo = p.seo as { title?: string; description?: string } | null;
                return seo?.title && seo.title.trim() !== "";
            }
        ).length;
        const metaTitleScore = (productsWithMetaTitle / totalProducts) * 25;

        // Meta description completion (25% weight)
        const productsWithMetaDesc = products.filter(
            (p) => {
                const seo = p.seo as { title?: string; description?: string } | null;
                return seo?.description && seo.description.trim() !== "";
            }
        ).length;
        const metaDescScore = (productsWithMetaDesc / totalProducts) * 25;

        // Structured data (20% weight) - placeholder for now
        const structuredDataScore = 0; // Will be calculated when Theme Extension is active

        return Math.round(altTextScore + metaTitleScore + metaDescScore + structuredDataScore);
    };

    const healthScore = calculateHealthScore();

    // Prepare data table rows
    const tableRows =
        missingAltData?.productsWithMissingAlt.slice(0, 20).map((product) => [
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
        <Page
            title="SEO Health Dashboard"
            subtitle="Monitor and optimize your store's SEO performance"
            primaryAction={{
                content: "Refresh Data",
                onAction: fetchMissingAltData,
                loading,
            }}
        >
            <Layout>
                {error && (
                    <Layout.Section>
                        <Banner tone="critical" title="Error loading SEO data">
                            <p>{error}</p>
                        </Banner>
                    </Layout.Section>
                )}

                {/* Overall SEO Score */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <InlineStack align="space-between" blockAlign="center">
                                <Text variant="headingLg" as="h2">
                                    Overall SEO Health Score
                                </Text>
                                <Text variant="heading2xl" as="p" fontWeight="bold">
                                    {healthScore}/100
                                </Text>
                            </InlineStack>
                            <ProgressBar
                                progress={healthScore}
                                size="large"
                                tone={
                                    (healthScore >= 80
                                        ? "success"
                                        : healthScore >= 50
                                            ? "primary"
                                            : "critical") as "success" | "primary" | "critical"
                                }
                            />
                            <Text variant="bodyMd" as="p" tone="subdued">
                                {healthScore >= 80
                                    ? "Excellent! Your store's SEO is in great shape."
                                    : healthScore >= 50
                                        ? "Good progress, but there's room for improvement."
                                        : "Critical issues detected. Please review and fix SEO problems."}
                            </Text>
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Issue Summary Cards */}
                <Layout.Section>
                    <InlineGrid columns={{ xs: 1, sm: 2, md: 4 }} gap="400">
                        <Card>
                            <BlockStack gap="200">
                                <Text variant="headingMd" as="h3" tone="subdued">
                                    Missing Alt Text
                                </Text>
                                <Text variant="heading2xl" as="p">
                                    {missingAltData?.summary.totalMissingAltImages || 0}
                                </Text>
                                <Text variant="bodyMd" as="p" tone="subdued">
                                    images across {missingAltData?.summary.productsWithIssues || 0}{" "}
                                    products
                                </Text>
                            </BlockStack>
                        </Card>

                        <Card>
                            <BlockStack gap="200">
                                <Text variant="headingMd" as="h3" tone="subdued">
                                    Products Scanned
                                </Text>
                                <Text variant="heading2xl" as="p">
                                    {missingAltData?.summary.totalProductsScanned || 0}
                                </Text>
                                <Text variant="bodyMd" as="p" tone="subdued">
                                    total products analyzed
                                </Text>
                            </BlockStack>
                        </Card>

                        <Card>
                            <BlockStack gap="200">
                                <Text variant="headingMd" as="h3" tone="subdued">
                                    Images Scanned
                                </Text>
                                <Text variant="heading2xl" as="p">
                                    {missingAltData?.summary.totalImagesScanned || 0}
                                </Text>
                                <Text variant="bodyMd" as="p" tone="subdued">
                                    total images checked
                                </Text>
                            </BlockStack>
                        </Card>

                        <Card>
                            <BlockStack gap="200">
                                <Text variant="headingMd" as="h3" tone="subdued">
                                    Completion Rate
                                </Text>
                                <Text variant="heading2xl" as="p">
                                    {missingAltData
                                        ? Math.round(
                                            ((missingAltData.summary.totalImagesScanned -
                                                missingAltData.summary.totalMissingAltImages) /
                                                (missingAltData.summary.totalImagesScanned || 1)) *
                                            100
                                        )
                                        : 0}
                                    %
                                </Text>
                                <Text variant="bodyMd" as="p" tone="subdued">
                                    images with alt text
                                </Text>
                            </BlockStack>
                        </Card>
                    </InlineGrid>
                </Layout.Section>

                {/* Products with Issues Table */}
                {missingAltData && missingAltData.productsWithMissingAlt.length > 0 && (
                    <Layout.Section>
                        <Card padding="0">
                            <Box padding="400" paddingBlockEnd="0">
                                <Text variant="headingLg" as="h2">
                                    Products Needing Attention
                                </Text>
                                <Text variant="bodyMd" as="p" tone="subdued">
                                    Top products with missing image alt text (showing{" "}
                                    {Math.min(20, missingAltData.productsWithMissingAlt.length)} of{" "}
                                    {missingAltData.productsWithMissingAlt.length})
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
                        </Card>
                    </Layout.Section>
                )}

                {/* No Issues Banner */}
                {missingAltData &&
                    missingAltData.productsWithMissingAlt.length === 0 && (
                        <Layout.Section>
                            <Banner tone="success" title="All images have alt text!">
                                <p>
                                    Great job! All your product images have descriptive alt text.
                                    This improves both SEO and accessibility.
                                </p>
                            </Banner>
                        </Layout.Section>
                    )}
            </Layout>
        </Page>
    );
}
