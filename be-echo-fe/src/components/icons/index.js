import React from "react";
import CameraIconSvg from "./CameraIcon.svg?react";
import HomeIconSvg from "./HomeIcon.svg?react";
import InfoIconSvg from "./InfoIcon.svg?react";
import RotateIconSvg from "./RotateIcon.svg?react";
import SettingsIconSvg from "./SettingsIcon.svg?react";
import LockIconSvg from "./LockIcon.svg?react";
import ChartIconSvg from "./ChartIcon.svg?react";
import TrophyIconSvg from "./TrophyIcon.svg?react";
import GoogleIconSvg from "./GoogleIcon.svg?react";
import CommunityIconSvg from "./CommunityIcon.svg?react";

export const CameraIcon = () => <CameraIconSvg />;

export const HomeIcon = ({ active }) => (
  <HomeIconSvg className={active ? "active" : ""} />
);

export const InfoIcon = () => <InfoIconSvg />;

export const RotateIcon = () => <RotateIconSvg />;

export const SettingsIcon = ({ active }) => (
  <SettingsIconSvg className={active ? "active" : ""} />
);

export const LockIcon = () => <LockIconSvg />;

export const ChartIcon = ({ active }) => (
  <ChartIconSvg className={active ? "active" : ""} />
);

export const TrophyIcon = ({ active }) => (
  <TrophyIconSvg className={active ? "active" : ""} />
);

export const GoogleIcon = () => <GoogleIconSvg />;

export const CommunityIcon = ({ active }) => (
  <CommunityIconSvg className={active ? "active" : ""} />
);
