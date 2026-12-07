import { Goal, Target, CarFront, Bike, TennisBall, Shuttlecock, Basketball, type LucideIcon } from "lucide-react";

export const SPORT_ICONS: Record<string, LucideIcon> = {
  football: Goal,
  cricket: Target,
  f1: CarFront,
  motogp: Bike,
  tennis: TennisBall,
  badminton: Shuttlecock,
  basketball: Basketball,
};
