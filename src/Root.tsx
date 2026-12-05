import React from "react";
import { Composition } from "remotion";
import FansBagian2 from "./FansBagian2";
import FansBagian3 from "./FansBagian3";
import FansBagian4 from "./FansBagian4";

export const Root: React.FC = () => (
  <>
    <Composition
      id="FansB2"
      component={FansBagian2}
      durationInFrames={883}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="FansB3"
      component={FansBagian3}
      durationInFrames={780}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="FansB4"
      component={FansBagian4}
      durationInFrames={1048}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
