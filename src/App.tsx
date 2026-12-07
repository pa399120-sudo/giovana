import { useEffect } from 'react';

const TARGET_URL = 'https://giovanaalex.netlify.app/';

export default function App() {
  useEffect(() => {
    window.location.replace(TARGET_URL);
  }, []);

  return (
    <main className="min-h-screen w-full bg-[#FAF7F2] text-[#2E1E16] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md bg-[#FFFDF9] border border-[#DFD3C3] rounded-2xl shadow-sm px-8 py-12 text-center space-y-6">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.22em] text-[#8C6D3F] font-semibold">
            G &amp; A
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#2E1E16]">
            Giovana &amp; Alex
          </h1>
        </div>

        <div className="flex items-center justify-center gap-3 w-32 mx-auto" aria-hidden="true">
          <span className="h-px flex-1 bg-[#DFD3C3]" />
          <span className="w-1.5 h-1.5 rotate-45 bg-[#8C6D3F]" />
          <span className="h-px flex-1 bg-[#DFD3C3]" />
        </div>

        <p className="text-sm sm:text-base text-[#5C4435] leading-relaxed">
          Redirecionando para o site oficial do casamento de Giovana &amp; Alex...
        </p>

        <div className="pt-1">
          <a
            href={TARGET_URL}
            className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#2E1E16] hover:bg-[#3D281D] text-[#FAF7F2] text-xs sm:text-sm font-semibold tracking-wider transition shadow-xs"
          >
            Acessar o site agora
          </a>
        </div>
      </div>
    </main>
  );
}
