function LiveTrackingPreview() {
  return (
    <section className="py-24">
      <div className="max-w-6xl mx-auto px-6">

        <div className="glass rounded-3xl p-10 border border-white/10">
          
          <h2 className="text-5xl font-bold mb-6">
            Live Mechanic Tracking
          </h2>

          <p className="text-gray-400 mb-10">
            Future-ready tracking system UI preview.
          </p>

          <div className="h-[400px] rounded-2xl bg-slate-900 flex items-center justify-center border border-dashed border-yellow-400">
            
            <div className="text-center">
              <h3 className="text-3xl font-bold">
                Tracking Coming Soon
              </h3>

              <p className="text-gray-400 mt-3">
                TODO: Future socket/map integration
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LiveTrackingPreview;