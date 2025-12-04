export const Mobile = ({ children }: { children: React.ReactNode }) => {
  return <div className="block lg:hidden">{children}</div>;
};

export const Desktop = ({ children }: { children: React.ReactNode }) => {
  return <div className="hidden lg:block">{children}</div>;
};
