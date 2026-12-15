function Home({ children }) {
  return (
    <div className="m-auto flex min-h-screen w-full flex-col items-center px-7.5 pt-8 pb-[calc(8rem+env(safe-area-inset-bottom))]">
      {children}
    </div>
  );
}

export default Home;
