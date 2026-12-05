import React from "react";
import { Composition } from "remotion";
import FansBagian2 from "./FansBagian2";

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
  </>
);
