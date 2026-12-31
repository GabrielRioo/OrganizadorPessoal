import { useOutletContext } from "react-router-dom";
import type { Trip } from "../../types/models";

export type TripOutletContext = {
  trip: Trip;
  reloadTrip: () => Promise<void>;
};

export function useTripOutlet() {
  return useOutletContext<TripOutletContext>();
}
