import React from "react";

const Skeleton = ({ width, height, borderRadius = "8px", className = "" }) => {
  return (
    <div
      className={`skeleton ${className}`}
      style={{
        width: width || "100%",
        height: height || "20px",
        borderRadius,
      }}
    />
  );
};

export const SkeletonCard = () => (
  <div className="flex gap-4 p-4 bg-white rounded-xl border border-[rgba(9,19,31,0.08)]">
    <Skeleton width="60px" height="60px" borderRadius="12px" />
    <div className="flex-1 flex flex-col gap-2 justify-center">
      <Skeleton width="60%" height="16px" />
      <Skeleton width="40%" height="14px" />
    </div>
  </div>
);

export const SkeletonPill = () => (
  <div className="w-full">
    <Skeleton width="100%" height="40px" borderRadius="12px" />
  </div>
);

export default Skeleton;

