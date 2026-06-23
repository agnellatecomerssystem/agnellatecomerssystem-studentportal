import { Link } from "react-router-dom";

const Navbar = () => (
  <nav className="bg-primary px-4 py-4 shadow-lg border-b border-primary-foreground/10">
    <div className="container mx-auto flex items-center gap-3">
      <div className="h-10 w-10 rounded-md bg-primary-foreground flex items-center justify-center shadow-sm">
        {/* <span className="text-primary font-extrabold text-base tracking-tight"> */}
        <img
          src="apv.png"
          alt="APV Logo"
          className="h-full w-full object-contain"
        />
        {/* </span> */}
      </div>
      <div>
        <Link
          to="/"
          className="text-primary-foreground font-bold text-lg md:text-xl tracking-tight leading-none"
        >
          APV Late Comers
        </Link>
        <p className="text-primary-foreground/60 text-[10px] md:text-xs tracking-widest uppercase leading-none mt-0.5">
          System
        </p>
      </div>
    </div>
  </nav>
);

export default Navbar;
