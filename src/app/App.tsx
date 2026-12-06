
function App() {
  return (
    <div className="min-h-screen bg-cine-bg flex items-center justify-center">
      <div className="bg-cine-card border border-cine-border rounded-xl p-8">
        <h1 className="text-3xl font-bold text-white">
          CineBook Dashboard
        </h1>

        <p className="text-cine-muted mt-2">
          Your theatre management workspace.
        </p>

        <button className="mt-6 bg-cine-primary px-5 py-2.5 rounded-lg font-semibold">
          Get Started
        </button>
      </div>
    </div>
  )
}

export default App
