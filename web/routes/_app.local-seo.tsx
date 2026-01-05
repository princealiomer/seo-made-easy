import {
    Banner,
    BlockStack,
    Button,
    Card,
    Checkbox,
    ChoiceList,
    InlineGrid,
    InlineStack,
    Layout,
    Link,
    Page,
    Select,
    Text,
    TextField,
    Toast,
} from "@shopify/polaris";
import { useState } from "react";

const DAYS_OF_WEEK = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
];

export default function LocalSEO() {
    // NAP Data
    const [businessName, setBusinessName] = useState("");
    const [streetAddress, setStreetAddress] = useState("");
    const [city, setCity] = useState("");
    const [state, setState] = useState("");
    const [postalCode, setPostalCode] = useState("");
    const [country, setCountry] = useState("US");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");

    // Location
    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");

    // Business Details
    const [businessType, setBusinessType] = useState("Store");
    const [priceRange, setPriceRange] = useState("$$");
    const [paymentMethods, setPaymentMethods] = useState<string[]>([
        "Cash",
        "Credit Card",
    ]);

    // Hours
    const [hours, setHours] = useState(
        DAYS_OF_WEEK.reduce((acc, day) => {
            acc[day] = { closed: false, opens: "09:00", closes: "17:00" };
            return acc;
        }, {} as Record<string, { closed: boolean; opens: string; closes: string }>)
    );

    // Service Areas
    const [servedAreas, setServedAreas] = useState("");

    // UI State
    const [saving, setSaving] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState("");

    const toggleDayClosed = (day: string) => {
        setHours({
            ...hours,
            [day]: { ...hours[day], closed: !hours[day].closed },
        });
    };

    const updateHours = (day: string, field: "opens" | "closes", value: string) => {
        setHours({
            ...hours,
            [day]: { ...hours[day], [field]: value },
        });
    };

    const handleSave = async () => {
        if (!businessName || !streetAddress || !city || !postalCode || !phone) {
            setToastMessage("Please fill in all required fields");
            setShowToast(true);
            return;
        }

        setSaving(true);
        // TODO: Call API to save settings
        setTimeout(() => {
            setSaving(false);
            setToastMessage("Local SEO settings saved successfully!");
            setShowToast(true);
        }, 1000);
    };

    return (
        <Page
            title="Local SEO & Knowledge Graph"
            subtitle="Help local customers find your store in Google Maps and local search"
            backAction={{ content: "Dashboard", url: "/seo-dashboard" }}
        >
            <Layout>
                {/* Info Banner */}
                <Layout.Section>
                    <Banner tone="info">
                        <p>
                            <strong>Local SEO</strong> helps your business appear in Google
                            Maps, "near me" searches, and builds a Google Knowledge Panel with
                            accurate business information.
                        </p>
                    </Banner>
                </Layout.Section>

                {/* NAP Information */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Business Information (NAP)
                            </Text>

                            <TextField
                                label="Business Name"
                                value={businessName}
                                onChange={setBusinessName}
                                autoComplete="off"
                                requiredIndicator
                                helpText="Exact name as it appears on Google My Business"
                            />

                            <TextField
                                label="Street Address"
                                value={streetAddress}
                                onChange={setStreetAddress}
                                autoComplete="off"
                                requiredIndicator
                            />

                            <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
                                <TextField
                                    label="City"
                                    value={city}
                                    onChange={setCity}
                                    autoComplete="off"
                                    requiredIndicator
                                />
                                <TextField
                                    label="State/Province"
                                    value={state}
                                    onChange={setState}
                                    autoComplete="off"
                                    placeholder="NY"
                                />
                            </InlineGrid>

                            <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
                                <TextField
                                    label="Postal Code"
                                    value={postalCode}
                                    onChange={setPostalCode}
                                    autoComplete="off"
                                    requiredIndicator
                                />
                                <TextField
                                    label="Country Code"
                                    value={country}
                                    onChange={setCountry}
                                    autoComplete="off"
                                    placeholder="US"
                                />
                            </InlineGrid>

                            <TextField
                                label="Phone Number"
                                value={phone}
                                onChange={setPhone}
                                type="tel"
                                autoComplete="off"
                                requiredIndicator
                                helpText="Include country code, e.g., +1-555-123-4567"
                            />

                            <TextField
                                label="Email Address"
                                value={email}
                                onChange={setEmail}
                                type="email"
                                autoComplete="off"
                            />
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Location & Coordinates */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Location Details
                            </Text>

                            <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
                                <TextField
                                    label="Latitude"
                                    type="number"
                                    value={latitude}
                                    onChange={setLatitude}
                                    autoComplete="off"
                                    helpText="e.g., 40.7128"
                                />
                                <TextField
                                    label="Longitude"
                                    type="number"
                                    value={longitude}
                                    onChange={setLongitude}
                                    autoComplete="off"
                                    helpText="e.g., -74.0060"
                                />
                            </InlineGrid>

                            <Banner tone="info">
                                <p>
                                    Get coordinates from{" "}
                                    <Link
                                        url="https://www.google.com/maps"
                                        target="_blank"
                                        removeUnderline
                                    >
                                        Google Maps
                                    </Link>
                                    : Right-click your location → Click the coordinates to copy
                                </p>
                            </Banner>
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Business Details */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Business Details
                            </Text>

                            <Select
                                label="Business Type"
                                options={[
                                    { label: "General Store", value: "Store" },
                                    { label: "Restaurant", value: "Restaurant" },
                                    { label: "Local Business", value: "LocalBusiness" },
                                    { label: "Auto Dealer", value: "AutoDealer" },
                                    { label: "Dentist", value: "Dentist" },
                                    { label: "Electrician", value: "Electrician" },
                                    { label: "Real Estate Agent", value: "RealEstateAgent" },
                                    { label: "Legal Service", value: "LegalService" },
                                    {
                                        label: "Health & Beauty",
                                        value: "HealthAndBeautyBusiness",
                                    },
                                    {
                                        label: "Professional Service",
                                        value: "ProfessionalService",
                                    },
                                ]}
                                value={businessType}
                                onChange={setBusinessType}
                            />

                            <Select
                                label="Price Range"
                                options={[
                                    { label: "$ (Inexpensive)", value: "$" },
                                    { label: "$$ (Moderate)", value: "$$" },
                                    { label: "$$$ (Expensive)", value: "$$$" },
                                    { label: "$$$$ (Very Expensive)", value: "$$$$" },
                                ]}
                                value={priceRange}
                                onChange={setPriceRange}
                            />

                            <ChoiceList
                                title="Payment Methods Accepted"
                                allowMultiple
                                choices={[
                                    { label: "Cash", value: "Cash" },
                                    { label: "Credit Card", value: "Credit Card" },
                                    { label: "Debit Card", value: "Debit Card" },
                                    { label: "PayPal", value: "PayPal" },
                                    { label: "Apple Pay", value: "Apple Pay" },
                                    { label: "Google Pay", value: "Google Pay" },
                                ]}
                                selected={paymentMethods}
                                onChange={setPaymentMethods}
                            />
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Business Hours */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Operating Hours
                            </Text>

                            {DAYS_OF_WEEK.map((day) => (
                                <InlineStack key={day} align="space-between" blockAlign="center">
                                    <div style={{ width: "120px" }}>
                                        <Text variant="bodyMd" as="p">
                                            {day}
                                        </Text>
                                    </div>
                                    <InlineStack gap="200" blockAlign="center">
                                        <Checkbox
                                            label="Closed"
                                            checked={hours[day].closed}
                                            onChange={() => toggleDayClosed(day)}
                                        />
                                        {!hours[day].closed && (
                                            <>
                                                <TextField
                                                    type="time"
                                                    value={hours[day].opens}
                                                    onChange={(val) => updateHours(day, "opens", val)}
                                                    label="Opens"
                                                    labelHidden
                                                    autoComplete="off"
                                                />
                                                <Text variant="bodyMd" as="span">
                                                    to
                                                </Text>
                                                <TextField
                                                    type="time"
                                                    value={hours[day].closes}
                                                    onChange={(val) => updateHours(day, "closes", val)}
                                                    label="Closes"
                                                    labelHidden
                                                    autoComplete="off"
                                                />
                                            </>
                                        )}
                                    </InlineStack>
                                </InlineStack>
                            ))}
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Service Area */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="300">
                            <Text variant="headingMd" as="h2">
                                Service Area
                            </Text>
                            <Text variant="bodyMd" as="p" tone="subdued">
                                Enter cities/regions you serve (one per line)
                            </Text>

                            <TextField
                                label="Served Areas"
                                value={servedAreas}
                                onChange={setServedAreas}
                                multiline={4}
                                autoComplete="off"
                                placeholder="New York, NY&#10;Brooklyn, NY&#10;Queens, NY"
                            />
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Validation Tools */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="300">
                            <Text variant="headingMd" as="h2">
                                📊 Test Your Schema
                            </Text>

                            <InlineStack gap="200">
                                <Button
                                    url="https://search.google.com/test/rich-results"
                                    target="_blank"
                                >
                                    Google Rich Results Test
                                </Button>
                                <Button url="https://validator.schema.org" target="_blank">
                                    Schema Validator
                                </Button>
                            </InlineStack>
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Save Button */}
                <Layout.Section>
                    <InlineStack align="end">
                        <Button variant="primary" onClick={handleSave} loading={saving}>
                            Save Local SEO Settings
                        </Button>
                    </InlineStack>
                </Layout.Section>
            </Layout>

            {showToast && (
                <Toast content={toastMessage} onDismiss={() => setShowToast(false)} />
            )}
        </Page>
    );
}
