import { useFindMany } from "@gadgetinc/react";
import {
    Autocomplete,
    Banner,
    BlockStack,
    Button,
    Card,
    Icon,
    InlineStack,
    Layout,
    Page,
    ProgressBar,
    Text,
    TextField,
    Toast,
} from "@shopify/polaris";
import { SearchIcon } from "@shopify/polaris-icons";
import { useCallback, useMemo, useState } from "react";
import { api } from "../api";

interface ShopifyCollection {
    id: string;
    title: string;
    productsCount: number;
}

export default function BulkMetaTitles() {
    const [selectedCollectionId, setSelectedCollectionId] = useState<string>("");
    const [titleTemplate, setTitleTemplate] = useState<string>(
        "{product.title} - {collection.title} | {shop.name}"
    );
    const [isUpdating, setIsUpdating] = useState(false);
    const [updateProgress, setUpdateProgress] = useState(0);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState("");
    const [toastError, setToastError] = useState(false);

    // Search state for autocomplete
    const [inputValue, setInputValue] = useState("");
    const [options, setOptions] = useState<{ value: string; label: string }[]>(
        []
    );

    // Fetch collections
    // @ts-ignore
    const [{ data: smartCollections, fetching: fetchingSmart }] = useFindMany(api.shopifySmartCollection, {
        select: {
            id: true,
            title: true,
            productsCount: true,
        },
        first: 50,
    });

    // @ts-ignore
    const [{ data: customCollections, fetching: fetchingCustom }] = useFindMany(api.shopifyCustomCollection, {
        select: {
            id: true,
            title: true,
            productsCount: true,
        },
        first: 50,
    });

    const collections = [
        ...((smartCollections as any[])?.map(c => ({ ...c, type: 'smart' })) || []),
        ...((customCollections as any[])?.map(c => ({ ...c, type: 'custom' })) || [])
    ] as any[];

    const fetchingCollections = fetchingSmart || fetchingCustom;

    // Filter collections based on input
    const updateText = useCallback(
        (value: string) => {
            setInputValue(value);

            if (!collections || value === "") {
                setOptions([]);
                return;
            }

            const filterRegex = new RegExp(value, "i");
            const resultOptions = (collections || [])
                .filter((collection: any) => collection.title?.match(filterRegex))
                .map((collection: any) => ({
                    value: collection.id,
                    label: collection.title || "Untitled Collection",
                }));

            setOptions(resultOptions);
        },
        [collections]
    );

    const updateSelection = useCallback(
        (selected: string[]) => {
            const selectedValue = selected[0];
            setSelectedCollectionId(selectedValue);

            const selectedCollection = collections?.find(
                (c: any) => c.id === selectedValue
            );
            setInputValue(selectedCollection?.title || "");
            setOptions([]);
        },
        [collections]
    );

    const selectedCollection = useMemo(
        () => collections?.find((c: any) => c.id === selectedCollectionId),
        [collections, selectedCollectionId]
    );

    // Handle bulk update
    const handleBulkUpdate = async () => {
        if (!selectedCollectionId || !titleTemplate.trim()) {
            setToastMessage("Please select a collection and enter a title template");
            setToastError(true);
            setShowToast(true);
            return;
        }

        setIsUpdating(true);
        setUpdateProgress(0);

        try {
            // Call the bulk update action
            const result = await (api as any).bulkUpdateCollectionMetaTitles({
                collectionId: selectedCollectionId,
                titleTemplate: titleTemplate,
            });

            if (result.success) {
                setToastMessage(
                    `Successfully updated ${result.data.updated} products!`
                );
                setToastError(false);
                setUpdateProgress(100);
            } else {
                throw new Error(result.error || "Update failed");
            }
        } catch (error: any) {
            console.error("Bulk update error:", error);
            setToastMessage(error.message || "Failed to update meta titles");
            setToastError(true);
        } finally {
            setIsUpdating(false);
            setShowToast(true);
        }
    };

    const textField = (
        <Autocomplete.TextField
            onChange={updateText}
            label="Select Collection"
            value={inputValue}
            prefix={<Icon source={SearchIcon as any} />}
            placeholder="Search collections..."
            autoComplete="off"
        />
    );

    return (
        <Page
            title="Bulk Meta Title Updates"
            subtitle="Set meta titles for all products in a collection using templates"
            backAction={{ content: "Dashboard", url: "/seo-dashboard" }}
        >
            <Layout>
                <Layout.Section>
                    <Banner tone="info">
                        <p>
                            <strong>How it works:</strong> Select a collection and define a
                            meta title template using variables. All products in the
                            collection will have their meta titles updated automatically.
                        </p>
                    </Banner>
                </Layout.Section>

                {/* Collection Selection */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Step 1: Select Collection
                            </Text>
                            <Autocomplete
                                options={options}
                                selected={selectedCollectionId ? [selectedCollectionId] : []}
                                onSelect={updateSelection}
                                textField={textField}
                                loading={fetchingCollections}
                            />
                            {selectedCollection && (
                                <Text variant="bodyMd" as="p" tone="subdued">
                                    Selected: <strong>{selectedCollection.title}</strong> (
                                    {selectedCollection.productsCount || 0} products)
                                </Text>
                            )}
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Template Editor */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Step 2: Configure Meta Title Template
                            </Text>
                            <TextField
                                label="Meta Title Template"
                                value={titleTemplate}
                                onChange={setTitleTemplate}
                                autoComplete="off"
                                helpText="Use variables: {product.title}, {product.type}, {collection.title}, {shop.name}, {vendor}"
                                maxLength={70}
                                showCharacterCount
                                placeholder="{product.title} - {collection.title} | {shop.name}"
                            />

                            <BlockStack gap="200">
                                <Text variant="headingSm" as="h3">
                                    Available Variables:
                                </Text>
                                <InlineStack gap="200" wrap>
                                    <Text variant="bodyMd" as="span" tone="subdued">
                                        <code>{"{product.title}"}</code> - Product name
                                    </Text>
                                    <Text variant="bodyMd" as="span" tone="subdued">
                                        <code>{"{product.type}"}</code> - Product type
                                    </Text>
                                    <Text variant="bodyMd" as="span" tone="subdued">
                                        <code>{"{collection.title}"}</code> - Collection name
                                    </Text>
                                    <Text variant="bodyMd" as="span" tone="subdued">
                                        <code>{"{shop.name}"}</code> - Store name
                                    </Text>
                                    <Text variant="bodyMd" as="span" tone="subdued">
                                        <code>{"{vendor}"}</code> - Product vendor
                                    </Text>
                                </InlineStack>
                            </BlockStack>

                            {selectedCollection && (
                                <Banner tone="info">
                                    <p>
                                        <strong>Preview</strong> (first product will look like):
                                        <br />
                                        <em>
                                            {titleTemplate
                                                .replace("{collection.title}", selectedCollection.title || "Collection")
                                                .replace("{shop.name}", "Your Store")
                                                .replace("{product.title}", "Example Product")
                                                .replace("{product.type}", "Example Type")
                                                .replace("{vendor}", "Example Vendor")}
                                        </em>
                                    </p>
                                </Banner>
                            )}
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Action Button */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <InlineStack align="space-between" blockAlign="center">
                                <div>
                                    <Text variant="headingMd" as="h2">
                                        Step 3: Apply Changes
                                    </Text>
                                    <Text variant="bodyMd" as="p" tone="subdued">
                                        This will update all products in the selected collection
                                    </Text>
                                </div>
                                <Button
                                    variant="primary"
                                    onClick={handleBulkUpdate}
                                    loading={isUpdating}
                                    disabled={!selectedCollectionId || !titleTemplate.trim()}
                                >
                                    Update All Products
                                </Button>
                            </InlineStack>

                            {isUpdating && (
                                <ProgressBar progress={updateProgress} size="small" />
                            )}
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Best Practices */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="300">
                            <Text variant="headingMd" as="h2">
                                ✅ Best Practices for Meta Titles
                            </Text>
                            <ul>
                                <li>Keep titles under 60-70 characters for best SEO</li>
                                <li>Include your primary keyword (usually product name)</li>
                                <li>Add store/brand name for brand recognition</li>
                                <li>Make each title unique and descriptive</li>
                                <li>Avoid keyword stuffing</li>
                            </ul>
                        </BlockStack>
                    </Card>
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
