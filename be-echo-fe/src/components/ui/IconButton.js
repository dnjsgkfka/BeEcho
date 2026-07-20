import React from "react";

const IconButton = ({ children, label, ...props }) => (
  <button type="button" className="w-10 h-10 rounded-2xl border-none bg-[rgba(9,19,31,0.06)] inline-flex items-center justify-center text-[var(--text)] cursor-pointer [&>svg]:w-[1.375rem] [&>svg]:h-[1.375rem] [&>svg]:block [&>svg]:shrink-0" aria-label={label} {...props}>
    {children}
  </button>
);

export default IconButton;

