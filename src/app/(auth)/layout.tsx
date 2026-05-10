export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mx-auto mb-4">
            <span className="text-black text-xl font-bold">B</span>
          </div>
          <h1 className="text-white text-2xl font-bold">BizIQ</h1>
          <p className="text-gray-400 text-sm mt-1">AI Business Intelligence</p>
        </div>
        {children}
      </div>
    </div>
  );
}
