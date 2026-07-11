import clsx from "clsx";

function Button({
  children,
  className,
  variant = "primary",
  ...props
}) {
  return (
    <button
      className={clsx(
        "px-6 py-3 rounded-xl transition-all duration-300 font-semibold",
        {
          "bg-yellow-400 text-black hover:scale-105":
            variant === "primary",

          "border border-white/20 glass hover:bg-white/10":
            variant === "outline",
        },
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;