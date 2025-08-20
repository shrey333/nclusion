import MandelbrotCanvas from "@/components/MandelbrotCanvas";

export async function generateStaticParams() {
  return [{}];
}

export default function Home() {
  return (
    <main className="w-screen h-screen">
      <MandelbrotCanvas
        width={2000}
        height={2000}
        maxIterations={1000}
        centerX={0}
        centerY={0}
        zoom={1}
      />
    </main>
  );
}
