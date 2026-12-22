import {Bedroom,Elastic,Carbon,SnowClock} from "./objects";
import {SkyStudy,Buoy,Commute} from "./weatherCuts";
import { Notebook, FogLane, OrbitIndia } from "./recap";
import { City, Dials } from "./city";
import type { Stage } from "./stage";
import type { Clock } from "./time";
import { EarthLab, CloudSection, Pacific, Road, Album } from "./labs";
import { SnowBasin, WheatField } from "./land";
import { Texture } from "three";
export const sets: Record<string, (s: Stage, a: Clock, map: Texture) => void> =
  {
    Bedroom, Elastic, Carbon, SnowClock, SkyStudy, Buoy, Commute, Notebook,
    FogLane,
    OrbitIndia,
    City,
    Dials,
    EarthLab,
    CloudSection,
    Pacific,
    Road,
    Album,
    WheatField,
    SnowBasin,
  };
export { Graphics } from "./graphics";
