import { create } from "zustand";

interface LocationState {
  city: string;
  locality: string;
  latitude: number | null;
  longitude: number | null;
  permissionStatus: "undetermined" | "granted" | "denied";
  setLocation: (payload: {
    city: string;
    locality: string;
    latitude?: number | null;
    longitude?: number | null;
  }) => void;
  setPermissionStatus: (status: "undetermined" | "granted" | "denied") => void;
}

export const useLocationStore = create<LocationState>((set) => ({
  city: "Chennai",
  locality: "",
  latitude: null,
  longitude: null,
  permissionStatus: "undetermined",
  setLocation: ({ city, locality, latitude = null, longitude = null }) =>
    set({ city, locality, latitude, longitude }),
  setPermissionStatus: (permissionStatus) => set({ permissionStatus }),
}));
