export type Checkin = { seat: string; at: string };

export type OccupancySnapshot = {
  occupied: Record<string, string>;
  checkins: Record<string, Checkin>;
  updatedAt: string;
};

export const emptyOccupancy = (): OccupancySnapshot => ({
  occupied: {},
  checkins: {},
  updatedAt: new Date().toISOString(),
});
