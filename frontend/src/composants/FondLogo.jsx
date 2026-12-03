import logo from '../assets/logo-demo.svg';

const FondLogo = ({ children }) => {
  return (
    <div className="relative min-h-[80vh] overflow-hidden">
      <img
        src={logo}
        alt=""
        className="pointer-events-none absolute left-1/2 top-1/2 w-[90%] max-w-3xl -translate-x-1/2 -translate-y-1/2 opacity-[0.08] select-none"
      />
      <div className="relative">{children}</div>
    </div>
  );
};

export default FondLogo;
