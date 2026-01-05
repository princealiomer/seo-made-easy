import { useFindMany } from "@gadgetinc/react";
import {
    Badge,
    Banner,
    BlockStack,
    Button,
    Card,
    DataTable,
    EmptyState,
    InlineGrid,
    InlineStack,
    Layout,
    Link,
    Modal,
    Page,
    Select,
    Text,
    TextField,
} from "@shopify/polaris";
import { useState } from "react";
import { api } from "../api";

export default function NotFoundMonitor() {
    const [statusFilter, setStatusFilter] = useState("active");
    const [selectedError, setSelectedError] = useState<any>(null);
    const [showRedirectModal, setShowRedirectModal] = useState(false);
    const [suggestions, setSuggestions] = useState<any[]>([]);
    const [loadingSuggestions, setLoadingSuggestions] = useState(false);
    const [selectedTarget, setSelectedTarget] = useState("");
    const [customTarget, setCustomTarget] = useState("");
    const [creating, setCreating] = useState(false);

    // Fetch 404 errors
    const [{ data: errors, fetching }] = useFindMany(api.errorLog404, {
        filter: statusFilter === "all" ? {} : { status: { equals: statusFilter } },
        sort: { hitCount: "Descending" },
        select: {
            id: true,
            requestedUrl: true,
            referrerUrl: true,
            hitCount: true,
            firstSeen: true,
            lastSeen: true,
            status: true,
            redirectTo: true,
        },
        first: 100,
    });

    // Get stats
    const totalErrors = errors?.length || 0;
    const activeErrors = errors?.filter((e) => e.status === "active").length || 0;
    const redirectedErrors =
        errors?.filter((e) => e.status === "redirected").length || 0;

    // Handle create redirect click
    const handleCreateRedirect = async (error: any) => {
        setSelectedError(error);
        setShowRedirectModal(true);
        setLoadingSuggestions(true);
        setSelectedTarget("");
        setCustomTarget("");

        try {
            // Fetch suggestions from backend
            const result = await api.suggestRedirectTargets({
                brokenUrl: error.requestedUrl,
                shopId: error.shop?.id || "",
            });

            setSuggestions(result.suggestions || []);
        } catch (err) {
            console.error("Failed to get suggestions:", err);
            setSuggestions([]);
        } finally {
            setLoadingSuggestions(false);
        }
    };

    // Handle redirect creation
    const handleSubmitRedirect = async () => {
        if (!selectedError) return;

        const targetUrl = selectedTarget || customTarget;
        if (!targetUrl) {
            alert("Please select or enter a redirect target URL");
            return;
        }

        setCreating(true);

        try {
            await api.createRedirect({
                errorLogId: selectedError.id,
                targetUrl: targetUrl,
            });

            // Close modal and reload to refresh data
            setShowRedirectModal(false);
            window.location.reload();
        } catch (err: any) {
            console.error("Failed to create redirect:", err);
            alert(`Error: ${err.message || "Failed to create redirect"}`);
        } finally {
            setCreating(false);
        }
    };

    // Prepare table data
    const tableRows = errors?.map((error) => [
        <Link url={error.requestedUrl} removeUnderline key={`url-${error.id}`}>
            <code>{error.requestedUrl}</code>
        </Link>,
        <Badge key={`hits-${error.id}`} tone="attention">
            {`${error.hitCount || 0} hits`}
        </Badge>,
        <Text variant="bodyMd" as="span" key={`first-${error.id}`} tone="subdued">
            {error.firstSeen ? new Date(error.firstSeen).toLocaleDateString() : "N/A"}
        </Text>,
        <Text variant="bodyMd" as="span" key={`last-${error.id}`} tone="subdued">
            {error.lastSeen ? new Date(error.lastSeen).toLocaleDateString() : "N/A"}
        </Text>,
        <Badge
            key={`status-${error.id}`}
            tone={
                error.status === "active"
                    ? "critical"
                    : error.status === "redirected"
                        ? "success"
                        : "info"
            }
        >
            {`${error.status}`}
        </Badge>,
        error.status === "active" ? (
            <Button
                size="slim"
                onClick={() => handleCreateRedirect(error)}
                key={`action-${error.id}`}
            >
                Create Redirect
            </Button>
        ) : error.redirectTo ? (
            <Text
                variant="bodyMd"
                as="span"
                key={`redirect-${error.id}`}
                tone="subdued"
            >
                → {error.redirectTo}
            </Text>
        ) : (
            <span key={`empty-${error.id}`}>-</span>
        ),
    ]) || [];

    return (
        <Page
            title="404 Monitor & Smart Redirects"
            subtitle="Track broken URLs and create SEO-friendly 301 redirects"
            backAction={{ content: "Dashboard", url: "/seo-dashboard" }}
        >
            <Layout>
                {/* Stats Cards */}
                <Layout.Section>
                    <InlineGrid columns={{ xs: 1, sm: 3 }} gap="400">
                        <Card>
                            <BlockStack gap="200">
                                <Text variant="headingMd" as="h3" tone="subdued">
                                    Total 404 Errors
                                </Text>
                                <Text variant="heading2xl" as="p">
                                    {totalErrors}
                                </Text>
                            </BlockStack>
                        </Card>

                        <Card>
                            <BlockStack gap="200">
                                <Text variant="headingMd" as="h3" tone="subdued">
                                    Active Errors
                                </Text>
                                <Text variant="heading2xl" as="p">
                                    {activeErrors}
                                </Text>
                            </BlockStack>
                        </Card>

                        <Card>
                            <BlockStack gap="200">
                                <Text variant="headingMd" as="h3" tone="subdued">
                                    Fixed This Month
                                </Text>
                                <Text variant="heading2xl" as="p">
                                    {redirectedErrors}
                                </Text>
                            </BlockStack>
                        </Card>
                    </InlineGrid>
                </Layout.Section>

                {/* Info Banner */}
                {totalErrors === 0 && (
                    <Layout.Section>
                        <Banner tone="info">
                            <p>
                                No 404 errors tracked yet. Make sure the <strong>404 Error
                                    Tracker</strong> theme extension is enabled in your theme's App
                                Embeds.
                            </p>
                        </Banner>
                    </Layout.Section>
                )}

                {/* Filters and Table */}
                <Layout.Section>
                    <Card padding="0">
                        <div style={{ padding: "16px", borderBottom: "1px solid #e1e3e5" }}>
                            <InlineStack align="space-between" blockAlign="center">
                                <Text variant="headingMd" as="h2">
                                    404 Error Log
                                </Text>
                                <Select
                                    label="Filter by status"
                                    labelInline
                                    options={[
                                        { label: "All", value: "all" },
                                        { label: "Active", value: "active" },
                                        { label: "Redirected", value: "redirected" },
                                        { label: "Ignored", value: "ignored" },
                                    ]}
                                    value={statusFilter}
                                    onChange={setStatusFilter}
                                />
                            </InlineStack>
                        </div>

                        {totalErrors > 0 ? (
                            <DataTable
                                columnContentTypes={["text", "text", "text", "text", "text", "text"]}
                                headings={[
                                    "Requested URL",
                                    "Hit Count",
                                    "First Seen",
                                    "Last Seen",
                                    "Status",
                                    "Action",
                                ]}
                                rows={tableRows}
                            />
                        ) : (
                            <div style={{ padding: "40px" }}>
                                <EmptyState
                                    heading="No 404 errors found"
                                    image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                                >
                                    <p>404 errors will appear here once visitors hit broken URLs on your store.</p>
                                </EmptyState>
                            </div>
                        )}
                    </Card>
                </Layout.Section>
            </Layout>

            {/* Create Redirect Modal */}
            <Modal
                open={showRedirectModal}
                onClose={() => setShowRedirectModal(false)}
                title={`Create Redirect for: ${selectedError?.requestedUrl}`}
                primaryAction={{
                    content: "Create 301 Redirect",
                    onAction: handleSubmitRedirect,
                    loading: creating,
                    disabled: !selectedTarget && !customTarget.trim(),
                }}
                secondaryActions={[
                    {
                        content: "Cancel",
                        onAction: () => setShowRedirectModal(false),
                    },
                ]}
            >
                <Modal.Section>
                    <BlockStack gap="400">
                        {loadingSuggestions ? (
                            <Text variant="bodyMd" as="p">
                                Finding similar URLs...
                            </Text>
                        ) : suggestions.length > 0 ? (
                            <>
                                <Text variant="headingMd" as="h3">
                                    Suggested Targets (based on similarity):
                                </Text>
                                <BlockStack gap="300">
                                    {suggestions.map((suggestion, index) => (
                                        <div
                                            key={index}
                                            style={{
                                                padding: "12px",
                                                border:
                                                    selectedTarget === suggestion.url
                                                        ? "2px solid #008060"
                                                        : "1px solid #e1e3e5",
                                                borderRadius: "8px",
                                                cursor: "pointer",
                                            }}
                                            onClick={() => {
                                                setSelectedTarget(suggestion.url);
                                                setCustomTarget("");
                                            }}
                                        >
                                            <InlineStack align="space-between" blockAlign="center">
                                                <BlockStack gap="100">
                                                    <Text variant="bodyMd" as="p" fontWeight="semibold">
                                                        {suggestion.url}
                                                    </Text>
                                                    <Text variant="bodySm" as="p" tone="subdued">
                                                        {suggestion.title} • {suggestion.matchReason}
                                                    </Text>
                                                </BlockStack>
                                                <Badge tone="info">{`${suggestion.similarity}% match`}</Badge>
                                            </InlineStack>
                                        </div>
                                    ))}
                                </BlockStack>
                            </>
                        ) : (
                            <Banner tone="warning">
                                <p>No suggestions found. Enter a custom URL below.</p>
                            </Banner>
                        )}

                        <TextField
                            label="Or enter custom redirect URL"
                            value={customTarget}
                            onChange={(value) => {
                                setCustomTarget(value);
                                setSelectedTarget("");
                            }}
                            placeholder="/products/new-product"
                            autoComplete="off"
                            helpText="Enter the full path where this URL should redirect to"
                        />

                        {(selectedTarget || customTarget) && (
                            <Banner tone="info">
                                <p>
                                    <strong>Preview:</strong> {selectedError?.requestedUrl} →{" "}
                                    {selectedTarget || customTarget}
                                </p>
                            </Banner>
                        )}
                    </BlockStack>
                </Modal.Section>
            </Modal>
        </Page>
    );
}
