function Card({ children, className }) {
  return (
    <div
      className={`glass rounded-3xl border border-white/10 p-6 ${className}`}
    >
      {children}
    </div>
  );
}

export default Card;