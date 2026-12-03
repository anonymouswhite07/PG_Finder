import React from "react";
import { fireEvent, render } from "@testing-library/react-native";

import { DailyQuoteCard } from "@/components/pg/DailyQuoteCard";
import { PGCard } from "@/components/pg/PGCard";
import { TrustScoreCard } from "@/components/pg/TrustScoreCard";
import { EmptyState } from "@/components/ui/StateViews";
import { useCompareStore } from "@/store/compareStore";
import { PGListing } from "@/types";

const samplePG: PGListing = {
  id: "pg-1",
  owner_id: "owner-1",
  name: "Sri Sai Residency PG",
  contact_phone: "9840123456",
  contact_email: "owner@example.com",
  address: "24 GST Road, Pallavaram",
  city: "Chennai",
  locality: "Pallavaram",
  latitude: 12.9675,
  longitude: 80.1491,
  rent_min: 8000,
  rent_max: 10500,
  gender_category: "boys",
  room_type: "both",
  food_available: true,
  sharing_options: [2, 3, 4],
  trust_score: 90,
  is_published: true,
  images: [],
  facilities: {
    washing_machine: true,
    wifi: true,
    parking: true,
    power_backup: true,
    cctv: true,
    housekeeping: true,
    other_facilities: [],
  },
  is_favourite: false,
  created_at: "2026-12-03T00:00:00Z",
  updated_at: "2026-12-03T00:00:00Z",
};

describe("PG Finder UI Components", () => {
  it("renders PGCard and triggers press", () => {
    const onPress = jest.fn();
    const { getByText } = render(<PGCard pg={samplePG} onPress={onPress} />);
    expect(getByText("Sri Sai Residency PG")).toBeTruthy();
    expect(getByText("Trust 90%")).toBeTruthy();
    fireEvent.press(getByText("Sri Sai Residency PG"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("renders TrustScoreCard with missing items and disclaimer", () => {
    const { getByText } = render(
      <TrustScoreCard
        score={70}
        breakdown={{
          score: 70,
          max_score: 100,
          missing_items: ["Upload at least 3 PG photographs"],
          disclaimer: "Completeness score only. Not legal verification.",
        }}
      />
    );
    expect(getByText("70/100")).toBeTruthy();
    expect(getByText("• Upload at least 3 PG photographs")).toBeTruthy();
  });

  it("renders DailyQuoteCard and EmptyState", () => {
    const { getByText } = render(
      <>
        <DailyQuoteCard
          quote={{
            quote_date: "2026-12-03",
            text: "Keep moving forward.",
            author: "PG Finder",
            timezone: "Asia/Kolkata",
          }}
        />
        <EmptyState title="No PG hostels available in this location." />
      </>
    );
    expect(getByText('"Keep moving forward."')).toBeTruthy();
    expect(getByText("No PG hostels available in this location.")).toBeTruthy();
  });

  it("manages compare selection in Zustand store", () => {
    const store = useCompareStore.getState();
    store.clear();
    store.togglePG(samplePG);
    expect(useCompareStore.getState().selected.length).toBe(1);
    expect(useCompareStore.getState().isSelected("pg-1")).toBe(true);
    store.togglePG(samplePG);
    expect(useCompareStore.getState().selected.length).toBe(0);
  });
});
