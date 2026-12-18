import type { HTMLAttributes, ReactNode } from "react";

type AuroraBackgroundProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  children?: ReactNode;
};

export function AuroraBackground({
  children,
  className = "",
  ...props
}: AuroraBackgroundProps) {
  return (
    <div {...props} className={`aurora-background ${className}`}>
      <div className="aurora-background__mesh" aria-hidden="true" />
      <div className="aurora-background__dots" aria-hidden="true" />
      {children}
    </div>
  );
}
