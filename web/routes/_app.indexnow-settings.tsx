import { useFindOne } from "@gadgetinc/react";
import {
    Banner,
    BlockStack,
    Button,
    Card,
    Checkbox,
    InlineStack,
    Layout,
    Page,
    Text,
    TextField,
    Toast,
} from "@shopify/polaris";
import { useState } from "react";
import { api } from "../api";

export default function IndexNowSettings() {
    const [apiKey, setApiKey] = useState("");
    const [enabled, setEnabled] = useState(true);
    const [autoSubmitOnCreate, setAutoSubmitOnCreate] = useState(true);
    const [autoSubmitOnUpdate, setAutoSubmitOnUpdate] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [saving, setSaving] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState("");
    const [toastError, setToastError] = useState(false);

    // TODO: Fetch existing settings when shop ID is available
    // For now, using local state

    const handleGenerateKey = async () => {
        setGenerating(true);
        try {
            const result = await api.generateIndexNowKey();
            setApiKey(result.apiKey);
            setToastMessage("API key generated successfully!");
            setToastError(false);
            setShowToast(true);
        } catch (error: any) {
            console.error("Failed to generate key:", error);
            setToastMessage(error.message || "Failed to generate key");
            setToastError(true);
            setShowToast(true);
        } finally {
            setGenerating(false);
        }
    };

    const handleSave = async () => {
        if (!apiKey.trim()) {
            setToastMessage("Please generate or enter an API key");
            setToastError(true);
            setShowToast(true);
            return;
        }

        setSaving(true);
        try {
            // TODO: Save settings when shop ID is available
            // await api.indexNowSettings.create({...})

            setToastMessage("Settings saved successfully!");
            setToastError(false);
            setShowToast(true);
        } catch (error: any) {
            console.error("Failed to save settings:", error);
            setToastMessage(error.message || "Failed to save settings");
            setToastError(true);
            setShowToast(true);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Page
            title="IndexNow Instant Indexing"
            subtitle="Get your products indexed faster by search engines"
            backAction={{ content: "Dashboard", url: "/seo-dashboard" }}
        >
            <Layout>
                {/* Info Banner */}
                <Layout.Section>
                    <Banner tone="info">
                        <p>
                            <strong>IndexNow</strong> instantly notifies Bing, Yandex, and
                            Seznam when your products are created or updated, improving
                            indexation speed compared to traditional crawling.
                        </p>
                    </Banner>
                </Layout.Section>

                {/* API Key Setup */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Step 1: API Key Setup
                            </Text>

                            <TextField
                                label="IndexNow API Key"
                                value={apiKey}
                                onChange={setApiKey}
                                autoComplete="off"
                                helpText="Generate a new key or paste an existing one"
                                maxLength={32}
                                showCharacterCount
                            />

                            <InlineStack gap="300">
                                <Button
                                    onClick={handleGenerateKey}
                                    loading={generating}
                                >
                                    Generate New Key
                                </Button>
                                {apiKey && (
                                    <Button
                                        variant="plain"
                                        onClick={() => navigator.clipboard.writeText(apiKey)}
                                    >
                                        Copy Key
                                    </Button>
                                )}
                            </InlineStack>

                            {apiKey && (
                                <Banner tone="success">
                                    <BlockStack gap="200">
                                        <Text variant="bodyMd" as="p" fontWeight="semibold">
                                            ✅ Key Generated Successfully
                                        </Text>
                                        <Text variant="bodyMd" as="p">
                                            Your key file is automatically hosted at:
                                            <br />
                                            <code>https://your-store.com/apps/seo/{apiKey}.txt</code>
                                        </Text>
                                        <Text variant="bodyMd" as="p" tone="subdued">
                                            The App Proxy handles this automatically - no manual file
                                            upload required!
                                        </Text>
                                    </BlockStack>
                                </Banner>
                            )}
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Configuration */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Step 2: Configure Auto-Submission
                            </Text>

                            <Checkbox
                                label="Enable IndexNow"
                                checked={enabled}
                                onChange={setEnabled}
                                helpText="Globally enable or disable IndexNow submissions"
                            />

                            <Checkbox
                                label="Auto-submit on product creation"
                                checked={autoSubmitOnCreate}
                                onChange={setAutoSubmitOnCreate}
                                disabled={!enabled}
                            />

                            <Checkbox
                                label="Auto-submit on product update"
                                checked={autoSubmitOnUpdate}
                                onChange={setAutoSubmitOnUpdate}
                                disabled={!enabled}
                            />

                            <Banner tone="info">
                                <p>
                                    <strong>Supported Search Engines:</strong>
                                    <br />
                                    ✅ Bing (Microsoft)
                                    <br />
                                    ✅ Yandex (Russia)
                                    <br />
                                    ✅ Seznam (Czech Republic)
                                    <br />
                                    <br />
                                    Submitting to one endpoint notifies all engines automatically.
                                </p>
                            </Banner>
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Manual Submission */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Manual URL Submission
                            </Text>

                            <Text variant="bodyMd" as="p" tone="subdued">
                                Submit product URLs manually for instant indexing. One URL per
                                line.
                            </Text>

                            <TextField
                                label="Product URLs"
                                value=""
                                onChange={() => { }}
                                multiline={6}
                                autoComplete="off"
                                placeholder={`https://your-store.com/products/example-1\nhttps://your-store.com/products/example-2`}
                                helpText="Maximum 10,000 URLs per submission"
                            />

                            <Button disabled={!apiKey || !enabled}>
                                Submit URLs to IndexNow
                            </Button>
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Stats */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Submission Statistics
                            </Text>

                            <InlineStack gap="400">
                                <div>
                                    <Text variant="bodyMd" as="p" tone="subdued">
                                        This Month
                                    </Text>
                                    <Text variant="heading2xl" as="p">
                                        0
                                    </Text>
                                </div>
                                <div>
                                    <Text variant="bodyMd" as="p" tone="subdued">
                                        Success Rate
                                    </Text>
                                    <Text variant="heading2xl" as="p">
                                        --%
                                    </Text>
                                </div>
                                <div>
                                    <Text variant="bodyMd" as="p" tone="subdued">
                                        Failed
                                    </Text>
                                    <Text variant="heading2xl" as="p">
                                        0
                                    </Text>
                                </div>
                            </InlineStack>

                            <Button variant="plain" url="/indexnow-history">
                                View Full History →
                            </Button>
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Save Button */}
                <Layout.Section>
                    <InlineStack align="end">
                        <Button variant="primary" onClick={handleSave} loading={saving}>
                            Save Settings
                        </Button>
                    </InlineStack>
                </Layout.Section>
            </Layout>

            {showToast && (
                <Toast
                    content={toastMessage}
                    onDismiss={() => setShowToast(false)}
                    error={toastError}
                />
            )}
        </Page>
    );
}
