// The one map projection, shared by every build script. Map space is 1000×1000 units.
import { geoConicConformal } from 'd3-geo';
export const W = 1000, H = 1000;
const frame = { type: 'MultiPoint', coordinates: [[-10.5, 35.5], [16.5, 35.5], [-10.5, 54], [16.5, 54]] };
export const proj = geoConicConformal().parallels([38, 52]).rotate([-3, 0])
  .fitExtent([[20, 20], [W - 20, H - 20]], frame).clipExtent([[-40, -40], [W + 40, H + 40]]);
