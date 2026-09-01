import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { CENTRES, FARMER, type CropId } from "./demo-data";

/**
 * Prototype application state. All mutations are local/mock so the flows are
 * fully interactive without a backend. Replace each setter with an API call
 * (server function / Lovable Cloud) when the backend is connected.
 */

export type Booking = {
  token: number;
  crop: CropId;
  quantity: number;
  vehicle: string;
  centreId: string;
  slotTime: string;
  date: string;
  waitMin: number;
};

export type FarmerProfile = {
  name: string;
  mobile: string;
  village: string;
  district: string;
  state: string;
  crops: CropId[];
  landArea: string;
  centreId: string;
  vehicle: string;
};

type Store = {
  isLoggedIn: boolean;
  login: (mobile: string) => void;
  logout: () => void;
  register: (p: FarmerProfile) => void;
  profile: FarmerProfile;

  booking: Booking;
  setBooking: (b: Booking) => void;

  serving: number;
  advanceServing: () => void;
  setServing: (n: number) => void;

  checkedIn: boolean;
  checkIn: () => void;

  online: boolean;
  toggleOnline: () => void;

  rerouted: boolean;
  rerouteToCentre: (centreId: string) => void;

  journeyStage: number;
  setJourneyStage: (n: number) => void;

  voiceOpen: boolean;
  setVoiceOpen: (v: boolean) => void;

  position: number;
  waitMin: number;
  centre: (typeof CENTRES)[number];
};

const DEFAULT_BOOKING: Booking = {
  token: 47,
  crop: "soybean",
  quantity: 18,
  vehicle: "Tractor Trolley",
  centreId: "c-a",
  slotTime: "10:30 AM",
  date: "Today",
  waitMin: 52,
};

const DEFAULT_PROFILE: FarmerProfile = {
  name: FARMER.name,
  mobile: FARMER.mobile,
  village: FARMER.village,
  district: FARMER.district,
  state: FARMER.state,
  crops: FARMER.crops,
  landArea: FARMER.landArea,
  centreId: FARMER.centreId,
  vehicle: FARMER.vehicle,
};

const StoreContext = createContext<Store | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [profile, setProfile] = useState<FarmerProfile>(DEFAULT_PROFILE);
  const [booking, setBooking] = useState<Booking>(DEFAULT_BOOKING);
  const [serving, setServing] = useState(38);
  const [checkedIn, setCheckedIn] = useState(false);
  const [online, setOnline] = useState(true);
  const [rerouted, setRerouted] = useState(false);
  const [journeyStage, setJourneyStage] = useState(2);
  const [voiceOpen, setVoiceOpen] = useState(false);

  // Simulated live queue movement — one token every 14 seconds.
  useEffect(() => {
    if (!isLoggedIn || !online) return;
    const id = setInterval(() => {
      setServing((s) => (s < booking.token ? s + 1 : s));
    }, 14000);
    return () => clearInterval(id);
  }, [isLoggedIn, online, booking.token]);

  const position = Math.max(booking.token - serving, 0);
  const waitMin = Math.max(position * 6 - 2, 0);
  const centre = CENTRES.find((c) => c.id === booking.centreId) ?? CENTRES[0]!;

  const login = useCallback((mobile: string) => {
    setProfile((p) => ({ ...p, mobile }));
    setIsLoggedIn(true);
  }, []);

  const value = useMemo<Store>(
    () => ({
      isLoggedIn,
      login,
      logout: () => setIsLoggedIn(false),
      register: (p) => {
        setProfile(p);
        setIsLoggedIn(true);
      },
      profile,
      booking,
      setBooking,
      serving,
      setServing,
      advanceServing: () => setServing((s) => s + 1),
      checkedIn,
      checkIn: () => {
        setCheckedIn(true);
        setJourneyStage((s) => Math.max(s, 3));
      },
      online,
      toggleOnline: () => setOnline((o) => !o),
      rerouted,
      rerouteToCentre: (centreId: string) => {
        setRerouted(true);
        setBooking((b) => ({ ...b, centreId, slotTime: "11:45 AM", waitMin: 24 }));
      },
      journeyStage,
      setJourneyStage,
      voiceOpen,
      setVoiceOpen,
      position,
      waitMin,
      centre,
    }),
    [
      isLoggedIn,
      login,
      profile,
      booking,
      serving,
      checkedIn,
      online,
      rerouted,
      journeyStage,
      voiceOpen,
      position,
      waitMin,
      centre,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside AppStoreProvider");
  return ctx;
}
