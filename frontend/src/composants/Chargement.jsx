import logo from '../assets/logo-demo.svg';

const Chargement = () => {
  return (
    <div className="mt-10 flex flex-col items-center gap-2">
      <img src={logo} alt="" className="h-20 w-auto animate-pulse" />
      <p className="text-sm opacity-70">Chargement…</p>
    </div>
  );
};

export default Chargement;
