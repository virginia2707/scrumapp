import React from "react";
import { Composition } from "remotion";
import { IaLycee } from "./videos/lycee/Lycee";
import { TOTAL } from "./videos/lycee/story";
export const Root: React.FC = () => (
  <Composition id="IaLycee" component={IaLycee} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
);
